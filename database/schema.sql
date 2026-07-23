-- =============================================
-- Telegram Shop Bot — Database Schema v2
-- =============================================

-- Categories
create table categories (
  id bigserial primary key,
  name text not null,
  slug text unique not null,
  image_url text,
  sort_order int default 0,
  created_at timestamptz default now()
);

-- Products (with stock)
create table products (
  id bigserial primary key,
  category_id bigint not null references categories(id) on delete cascade,
  name text not null,
  slug text unique not null,
  description text,
  price numeric(10,2) not null check (price >= 0),
  image_url text,
  stock int not null default 0 check (stock >= 0),
  is_active boolean default true,
  created_at timestamptz default now()
);

-- Tags
create table tags (
  id bigserial primary key,
  name text not null,
  slug text unique not null
);

-- Product ↔ Tag
create table product_tags (
  product_id bigint not null references products(id) on delete cascade,
  tag_id bigint not null references tags(id) on delete cascade,
  primary key (product_id, tag_id)
);

-- Users
create table users (
  id bigserial primary key,
  telegram_id bigint unique not null,
  username text,
  first_name text,
  phone text,
  created_at timestamptz default now()
);

-- Addresses
create table addresses (
  id bigserial primary key,
  user_id bigint not null references users(id) on delete cascade,
  label text not null default 'Основной',
  address_text text not null,
  latitude double precision,
  longitude double precision,
  is_default boolean default false,
  created_at timestamptz default now()
);

-- Carts (one per user)
create table carts (
  id bigserial primary key,
  user_id bigint unique not null references users(id) on delete cascade,
  created_at timestamptz default now()
);

-- Cart items
create table cart_items (
  id bigserial primary key,
  cart_id bigint not null references carts(id) on delete cascade,
  product_id bigint not null references products(id) on delete cascade,
  quantity int not null default 1 check (quantity > 0),
  created_at timestamptz default now(),
  unique(cart_id, product_id)
);

-- Orders
create table orders (
  id bigserial primary key,
  user_id bigint references users(id) on delete set null,
  address_id bigint references addresses(id) on delete set null,
  status text not null default 'new'
    check (status in ('new','confirmed','preparing','delivering','completed','cancelled')),
  delivery_date date,
  delivery_time text,
  total_price numeric(10,2) not null default 0 check (total_price >= 0),
  notes text,
  checkout_token uuid,
  delivery_address_text text,
  delivery_address_label text,
  delivery_latitude double precision,
  delivery_longitude double precision,
  customer_phone text,
  customer_name text,
  customer_username text,
  created_at timestamptz default now()
);

-- Order items
create table order_items (
  id bigserial primary key,
  order_id bigint not null references orders(id) on delete cascade,
  product_id bigint references products(id) on delete set null,
  quantity int not null default 1 check (quantity > 0),
  price numeric(10,2) not null check (price >= 0),
  product_name text,
  product_image_url text
);

-- Order status history
create table order_status_history (
  id bigserial primary key,
  order_id bigint not null references orders(id) on delete cascade,
  status text not null,
  changed_by bigint references users(id) on delete set null,
  notes text,
  created_at timestamptz default now()
);

-- Managers (with roles)
create table managers (
  id bigserial primary key,
  telegram_id bigint unique not null,
  username text,
  role text not null default 'manager'
    check (role in ('admin','manager','courier')),
  is_active boolean default true,
  created_at timestamptz default now()
);

-- Support messages
create table support_messages (
  id bigserial primary key,
  user_id bigint not null references users(id) on delete cascade,
  message text not null,
  reply text,
  is_resolved boolean default false,
  created_at timestamptz default now()
);

-- =============================================
-- Indexes
-- =============================================
create index idx_products_category on products(category_id);
create index idx_products_active on products(is_active);
create index idx_cart_items_cart on cart_items(cart_id);
create index idx_cart_items_product on cart_items(product_id);
create index idx_orders_user on orders(user_id);
create index idx_orders_status on orders(status);
create index idx_orders_created on orders(created_at desc);
create index idx_order_status_history_order on order_status_history(order_id);
create index idx_addresses_user on addresses(user_id);
create index idx_support_messages_user on support_messages(user_id);
create index idx_support_messages_resolved on support_messages(is_resolved);
create index idx_managers_active on managers(is_active);
create index idx_managers_telegram on managers(telegram_id);
create index idx_orders_checkout_token on orders(checkout_token) where checkout_token IS NOT NULL;

-- =============================================
-- Row Level Security (RLS)
-- =============================================
-- PII tables: RLS enabled, no policies = anon blocked
-- Public tables: RLS enabled, SELECT policy = anon can read catalog
-- service_role bypasses RLS (used by bot)

-- Enable RLS on all tables
alter table users enable row level security;
alter table addresses enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table order_status_history enable row level security;
alter table managers enable row level security;
alter table carts enable row level security;
alter table cart_items enable row level security;
alter table support_messages enable row level security;
alter table products enable row level security;
alter table categories enable row level security;
alter table tags enable row level security;
alter table product_tags enable row level security;

-- Public read-only policies (catalog)
create policy "Public read products" on products for select using (true);
create policy "Public read categories" on categories for select using (true);
create policy "Public read tags" on tags for select using (true);
create policy "Public read product_tags" on product_tags for select using (true);

-- =============================================
-- Atomic order creation function
-- =============================================
create or replace function create_order_atomic(
  p_user_id bigint,
  p_address_id bigint,
  p_delivery_date date,
  p_delivery_time text,
  p_items jsonb,
  p_checkout_token uuid DEFAULT NULL
)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id bigint;
  v_total numeric := 0;
  v_item jsonb;
  v_product record;
  v_item_price numeric;
  v_address_text text;
  v_address_label text;
  v_address_lat double precision;
  v_address_lon double precision;
  v_customer_phone text;
  v_customer_name text;
  v_customer_username text;
begin
  -- [GUARD] Reject empty items
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'Order must contain at least one item';
  end if;

  -- [IDEMPOTENCY] If token already used, return existing order
  if p_checkout_token IS NOT NULL then
    select id into v_order_id
    from orders
    where checkout_token = p_checkout_token;

    if found then
      return v_order_id;
    end if;
  end if;

  -- [SNAPSHOT] Customer info
  select phone, first_name, username
  into v_customer_phone, v_customer_name, v_customer_username
  from users where id = p_user_id;

  -- [VALIDATE] Address belongs to user
  if not exists (
    select 1 from addresses
    where id = p_address_id and user_id = p_user_id
  ) then
    raise exception 'Address % does not belong to user %', p_address_id, p_user_id;
  end if;

  -- [SNAPSHOT] Address info
  select address_text, label, latitude, longitude
  into v_address_text, v_address_label, v_address_lat, v_address_lon
  from addresses where id = p_address_id;

  -- [LOCK + VALIDATE] Deterministic order by product_id prevents deadlock
  for v_item in
    select item from jsonb_array_elements(p_items) as item
    order by (item->>'product_id')::bigint
  loop
    -- [GUARD] Validate quantity > 0 (defense-in-depth)
    if (v_item->>'quantity')::int <= 0 then
      raise exception 'Quantity must be at least 1 for product %', v_item->>'product_id';
    end if;

    select id, name, price, stock, image_url into v_product
    from products
    where id = (v_item->>'product_id')::bigint
      and is_active = true
    for update;

    if not found then
      raise exception 'Product % not found or inactive', v_item->>'product_id';
    end if;

    if v_product.stock < (v_item->>'quantity')::int then
      raise exception 'Insufficient stock for "%": available %, requested %',
        v_product.name, v_product.stock, (v_item->>'quantity')::int;
    end if;

    v_total := v_total + v_product.price * (v_item->>'quantity')::int;
  end loop;

  -- [CREATE ORDER] with all snapshot fields
  insert into orders (
    user_id, address_id, status, delivery_date, delivery_time,
    total_price, checkout_token,
    delivery_address_text, customer_phone,
    customer_name, customer_username,
    delivery_address_label, delivery_latitude, delivery_longitude
  ) values (
    p_user_id, p_address_id, 'new', p_delivery_date, p_delivery_time,
    v_total, p_checkout_token,
    v_address_text, v_customer_phone,
    v_customer_name, v_customer_username,
    v_address_label, v_address_lat, v_address_lon
  )
  returning id into v_order_id;

  -- [CREATE ITEMS + DECREMENT] with snapshot fields, same deterministic order
  for v_item in
    select item from jsonb_array_elements(p_items) as item
    order by (item->>'product_id')::bigint
  loop
    select price, name, image_url into v_item_price, v_product.name, v_product.image_url
    from products where id = (v_item->>'product_id')::bigint;

    insert into order_items (order_id, product_id, quantity, price, product_name, product_image_url)
    values (v_order_id, (v_item->>'product_id')::bigint, (v_item->>'quantity')::int, v_item_price, v_product.name, v_product.image_url);

    update products
    set stock = stock - (v_item->>'quantity')::int
    where id = (v_item->>'product_id')::bigint;
  end loop;

  -- [CLEAR CART]
  delete from cart_items
  where cart_id = (select id from carts where user_id = p_user_id);

  -- [LOG STATUS]
  insert into order_status_history (order_id, status, changed_by)
  values (v_order_id, 'new', p_user_id);

  return v_order_id;

exception
  when unique_violation then
    -- Another transaction inserted first with this token — return existing order
    if p_checkout_token IS NOT NULL then
      select id into v_order_id
      from orders
      where checkout_token = p_checkout_token;
      if found then
        return v_order_id;
      end if;
    end if;
    -- Re-raise if we can't find the existing order
    raise;
end;
$$;
