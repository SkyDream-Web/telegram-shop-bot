-- =============================================
-- Telegram Shop Bot — Database Schema
-- =============================================

create table categories (
  id bigserial primary key,
  name text not null,
  slug text unique not null,
  image_url text,
  sort_order int default 0,
  created_at timestamptz default now()
);

create table products (
  id bigserial primary key,
  category_id bigint references categories(id) on delete cascade,
  name text not null,
  slug text unique not null,
  description text,
  price numeric(10,2) not null check (price >= 0),
  image_url text,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table tags (
  id bigserial primary key,
  name text not null,
  slug text unique not null
);

create table product_tags (
  product_id bigint references products(id) on delete cascade,
  tag_id bigint references tags(id) on delete cascade,
  primary key (product_id, tag_id)
);

create table users (
  id bigserial primary key,
  telegram_id bigint unique not null,
  username text,
  first_name text,
  phone text,
  created_at timestamptz default now()
);

create table addresses (
  id bigserial primary key,
  user_id bigint references users(id) on delete cascade,
  label text not null default 'Основной',
  address_text text not null,
  latitude double precision,
  longitude double precision,
  is_default boolean default false,
  created_at timestamptz default now()
);

create table carts (
  id bigserial primary key,
  user_id bigint unique references users(id) on delete cascade,
  created_at timestamptz default now()
);

create table cart_items (
  id bigserial primary key,
  cart_id bigint references carts(id) on delete cascade,
  product_id bigint references products(id) on delete cascade,
  quantity int not null default 1 check (quantity > 0),
  created_at timestamptz default now(),
  unique(cart_id, product_id)
);

create table orders (
  id bigserial primary key,
  user_id bigint references users(id) on delete set null,
  address_id bigint references addresses(id) on delete set null,
  status text not null default 'new' check (status in ('new','confirmed','preparing','delivering','completed','cancelled')),
  delivery_date date,
  delivery_time text,
  total_price numeric(10,2) not null default 0 check (total_price >= 0),
  notes text,
  created_at timestamptz default now()
);

create table order_items (
  id bigserial primary key,
  order_id bigint references orders(id) on delete cascade,
  product_id bigint references products(id) on delete set null,
  quantity int not null default 1 check (quantity > 0),
  price numeric(10,2) not null check (price >= 0)
);

create table managers (
  id bigserial primary key,
  telegram_id bigint unique not null,
  username text,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table support_messages (
  id bigserial primary key,
  user_id bigint references users(id) on delete cascade,
  message text not null,
  reply text,
  is_resolved boolean default false,
  created_at timestamptz default now()
);

-- Indexes
create index idx_products_category on products(category_id);
create index idx_products_active on products(is_active);
create index idx_products_name_trgm on products using gin (name gin_trgm_ops);
create index idx_cart_items_cart on cart_items(cart_id);
create index idx_cart_items_product on cart_items(product_id);
create index idx_orders_user on orders(user_id);
create index idx_orders_status on orders(status);
create index idx_orders_created on orders(created_at desc);
create index idx_addresses_user on addresses(user_id);
create index idx_support_messages_user on support_messages(user_id);
create index idx_support_messages_resolved on support_messages(is_resolved);
create index idx_managers_active on managers(is_active);
create index idx_managers_telegram on managers(telegram_id);
