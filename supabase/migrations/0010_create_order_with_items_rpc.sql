-- ============================================================================
-- Metro El Faisal — Phase 2D
-- Migration 0010: Atomic order creation RPC function
-- ============================================================================

create or replace function public.create_order_with_items(
  p_customer_name text,
  p_customer_phone text,
  p_customer_notes text,
  p_items jsonb
)
returns jsonb
language plpgsql
security definer
as $$
declare
  v_order_id uuid;
  v_order_number text;
  v_product_subtotal numeric(10,2) := 0;
  v_item jsonb;
  v_product_id text;
  v_quantity integer;
  v_prod record;
  v_line_subtotal numeric(10,2);
  v_items_detail jsonb := '[]'::jsonb;
  v_price_changed boolean := false;
  v_price_changes jsonb := '[]'::jsonb;
begin
  if p_customer_name is null or length(trim(p_customer_name)) < 2 or length(trim(p_customer_name)) > 80 then
    return jsonb_build_object('success', false, 'error', 'INVALID_CUSTOMER_NAME', 'message', 'الاسم يجب أن يكون بين حرفين و80 حرفاً');
  end if;

  if p_customer_phone is null or not (trim(p_customer_phone) ~ '^0?1[0125][0-9]{8}$') then
    return jsonb_build_object('success', false, 'error', 'INVALID_CUSTOMER_PHONE', 'message', 'رقم الهاتف يجب أن يكون رقم موصل مصري صحيح (مثال: 01012345678)');
  end if;

  if p_items is null or jsonb_array_length(p_items) = 0 then
    return jsonb_build_object('success', false, 'error', 'EMPTY_ITEMS', 'message', 'سلة التسوق فارغة');
  end if;

  -- Phase 1: Validate items & calculate subtotal
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_product_id := v_item->>'productId';
    v_quantity := (v_item->>'quantity')::integer;

    if v_product_id is null or v_quantity is null or v_quantity <= 0 then
      return jsonb_build_object('success', false, 'error', 'INVALID_ITEM_DATA', 'message', 'بيانات المنتجات في السلة غير صالحة');
    end if;

    select id, name, price, is_available into v_prod from public.products where id = v_product_id;

    if not found then
      return jsonb_build_object('success', false, 'error', 'PRODUCT_NOT_FOUND', 'productId', v_product_id, 'message', 'المنتج غير موجود في الكتالوج');
    end if;

    if not v_prod.is_available then
      return jsonb_build_object('success', false, 'error', 'PRODUCT_UNAVAILABLE', 'productId', v_product_id, 'productName', v_prod.name, 'message', 'المنتج "' || v_prod.name || '" غير متوفر حالياً');
    end if;

    -- Check if client expected price matches DB price
    if v_item->>'expectedPrice' is not null then
      if ((v_item->>'expectedPrice')::numeric) != v_prod.price then
        v_price_changed := true;
        v_price_changes := v_price_changes || jsonb_build_object(
          'productId', v_product_id,
          'productName', v_prod.name,
          'oldPrice', (v_item->>'expectedPrice')::numeric,
          'newPrice', v_prod.price
        );
      end if;
    end if;

    v_line_subtotal := round(v_prod.price * v_quantity, 2);
    v_product_subtotal := v_product_subtotal + v_line_subtotal;
  end loop;

  if v_price_changed then
    return jsonb_build_object(
      'success', false,
      'error', 'PRICE_CHANGED',
      'message', 'تغيرت أسعار بعض المنتجات في السلة، يرجى مراجعة الأسعار الجديدة والموافقة عليها',
      'priceChanges', v_price_changes
    );
  end if;

  -- Phase 2: Create Order
  v_order_number := public.next_order_number();

  insert into public.orders (
    order_number,
    customer_name,
    customer_phone,
    status,
    product_subtotal,
    customer_notes
  ) values (
    v_order_number,
    trim(p_customer_name),
    trim(p_customer_phone),
    'pending_confirmation',
    v_product_subtotal,
    coalesce(p_customer_notes, '')
  ) returning id into v_order_id;

  -- Phase 3: Create Order Items
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_product_id := v_item->>'productId';
    v_quantity := (v_item->>'quantity')::integer;

    select name, price into v_prod from public.products where id = v_product_id;
    v_line_subtotal := round(v_prod.price * v_quantity, 2);

    insert into public.order_items (
      order_id,
      product_id,
      product_name,
      unit_price,
      quantity,
      line_subtotal
    ) values (
      v_order_id,
      v_product_id,
      v_prod.name,
      v_prod.price,
      v_quantity,
      v_line_subtotal
    );

    v_items_detail := v_items_detail || jsonb_build_object(
      'productId', v_product_id,
      'productName', v_prod.name,
      'unitPrice', v_prod.price,
      'quantity', v_quantity,
      'lineSubtotal', v_line_subtotal
    );
  end loop;

  return jsonb_build_object(
    'success', true,
    'orderId', v_order_id,
    'orderNumber', v_order_number,
    'customerName', trim(p_customer_name),
    'customerPhone', trim(p_customer_phone),
    'productSubtotal', v_product_subtotal,
    'customerNotes', coalesce(p_customer_notes, ''),
    'items', v_items_detail
  );
end;
$$;
