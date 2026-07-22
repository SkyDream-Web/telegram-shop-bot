-- =============================================
-- Migration: Snapshot fields + SELECT FOR UPDATE row locking
-- Prevents race conditions and preserves order history
-- =============================================

-- Snapshot columns on order_items (preserve product state at time of order)
ALTER TABLE order_items ADD COLUMN product_name text;
ALTER TABLE order_items ADD COLUMN product_image_url text;

-- Snapshot columns on orders (preserve address/phone at time of order)
ALTER TABLE orders ADD COLUMN delivery_address_text text;
ALTER TABLE orders ADD COLUMN customer_phone text;

-- Updated atomic order creation with row locking + snapshots
CREATE OR REPLACE FUNCTION create_order_atomic(
  p_user_id bigint,
  p_address_id bigint,
  p_delivery_date date,
  p_delivery_time text,
  p_items jsonb,
  p_checkout_token uuid DEFAULT NULL
)
returns bigint
language plpgsql
as $$
declare
  v_order_id bigint;
  v_total numeric := 0;
  v_item jsonb;
  v_product record;
  v_item_price numeric;
  v_address_text text;
  v_customer_phone text;
begin
  -- Idempotency: if token already used, return existing order
  if p_checkout_token IS NOT NULL then
    select id into v_order_id
    from orders
    where checkout_token = p_checkout_token;

    if found then
      return v_order_id;
    end if;
  end if;

  -- Snapshot customer phone
  select phone into v_customer_phone
  from users where id = p_user_id;

  -- Snapshot delivery address text
  select address_text into v_address_text
  from addresses where id = p_address_id;

  -- Validate items exist and have stock (ROW LOCK prevents race conditions)
  for v_item in select * from jsonb_array_elements(p_items)
  loop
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

  -- Create order with snapshot fields
  insert into orders (user_id, address_id, status, delivery_date, delivery_time, total_price, checkout_token, delivery_address_text, customer_phone)
  values (p_user_id, p_address_id, 'new', p_delivery_date, p_delivery_time, v_total, p_checkout_token, v_address_text, v_customer_phone)
  returning id into v_order_id;

  -- Create order items with snapshot fields and decrement stock
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    select price, name, image_url into v_item_price, v_product.name, v_product.image_url
    from products where id = (v_item->>'product_id')::bigint;

    insert into order_items (order_id, product_id, quantity, price, product_name, product_image_url)
    values (v_order_id, (v_item->>'product_id')::bigint, (v_item->>'quantity')::int, v_item_price, v_product.name, v_product.image_url);

    update products
    set stock = stock - (v_item->>'quantity')::int
    where id = (v_item->>'product_id')::bigint;
  end loop;

  -- Clear cart
  delete from cart_items
  where cart_id = (select id from carts where user_id = p_user_id);

  -- Log initial status
  insert into order_status_history (order_id, status, changed_by)
  values (v_order_id, 'new', p_user_id);

  return v_order_id;
end;
$$;
