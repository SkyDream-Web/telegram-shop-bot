-- =============================================
-- Migration: Add checkout_token for idempotent order creation
-- =============================================

-- Add checkout_token column to orders
ALTER TABLE orders ADD COLUMN checkout_token uuid;

-- Unique index prevents duplicate orders with the same token
CREATE UNIQUE INDEX idx_orders_checkout_token ON orders(checkout_token)
  WHERE checkout_token IS NOT NULL;

-- Updated atomic order creation function with idempotency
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

  -- Validate items exist and have stock
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    select id, name, price, stock into v_product
    from products
    where id = (v_item->>'product_id')::bigint
      and is_active = true;

    if not found then
      raise exception 'Product % not found or inactive', v_item->>'product_id';
    end if;

    if v_product.stock < (v_item->>'quantity')::int then
      raise exception 'Insufficient stock for "%": available %, requested %',
        v_product.name, v_product.stock, (v_item->>'quantity')::int;
    end if;

    v_total := v_total + v_product.price * (v_item->>'quantity')::int;
  end loop;

  -- Create order
  insert into orders (user_id, address_id, status, delivery_date, delivery_time, total_price, checkout_token)
  values (p_user_id, p_address_id, 'new', p_delivery_date, p_delivery_time, v_total, p_checkout_token)
  returning id into v_order_id;

  -- Create order items and decrement stock
  for v_item in select * from jsonb_array_elements(p_items)
  loop
    select price into v_item_price
    from products where id = (v_item->>'product_id')::bigint;

    insert into order_items (order_id, product_id, quantity, price)
    values (v_order_id, (v_item->>'product_id')::bigint, (v_item->>'quantity')::int, v_item_price);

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
