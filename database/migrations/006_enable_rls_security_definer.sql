-- =============================================
-- Migration 006: Enable RLS + SECURITY DEFINER
-- Security release package
-- =============================================
-- PREREQUISITE: Set SUPABASE_SERVICE_ROLE_KEY in .env
-- and update supabase.ts to use service_role key
-- =============================================

BEGIN;

-- =============================================
-- PART 1: Enable RLS on all tables
-- =============================================
-- Without policies, anon role loses ALL access
-- service_role bypasses RLS (bot continues working)

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_status_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE managers ENABLE ROW LEVEL SECURITY;
ALTER TABLE carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_tags ENABLE ROW LEVEL SECURITY;

-- =============================================
-- PART 2: Public read-only policies (catalog)
-- =============================================
-- anon can read public catalog data
-- All other tables: no policies = anon gets zero access

CREATE POLICY "Public read products"
  ON products FOR SELECT
  USING (true);

CREATE POLICY "Public read categories"
  ON categories FOR SELECT
  USING (true);

CREATE POLICY "Public read tags"
  ON tags FOR SELECT
  USING (true);

CREATE POLICY "Public read product_tags"
  ON product_tags FOR SELECT
  USING (true);

-- =============================================
-- PART 3: Fix create_order_atomic security
-- =============================================
-- Currently SECURITY INVOKER: runs as calling role (anon)
-- With RLS + no policies: ALL reads/writes FAIL
-- Change to SECURITY DEFINER: runs as owner, bypasses RLS

CREATE OR REPLACE FUNCTION create_order_atomic(
  p_user_id bigint,
  p_address_id bigint,
  p_delivery_date date,
  p_delivery_time text,
  p_items jsonb,
  p_checkout_token uuid DEFAULT NULL
)
RETURNS bigint
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
    if p_checkout_token IS NOT NULL then
      select id into v_order_id
      from orders
      where checkout_token = p_checkout_token;
      if found then
        return v_order_id;
      end if;
    end if;
    raise;
end;
$$;

COMMIT;
