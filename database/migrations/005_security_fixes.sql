-- Migration 005: Security fixes for create_order_atomic
-- Applied guards: empty items, address ownership, quantity validation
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
