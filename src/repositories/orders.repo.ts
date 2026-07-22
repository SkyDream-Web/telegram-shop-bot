import { getSupabase } from '../services/supabase.js';
import type { Order, OrderWithItems, OrderStatus } from '../types/index.js';

const T = 'orders';
const ITEMS = 'order_items';

export const ordersRepo = {
  async create(
    userId: number,
    addressId: number | null,
    items: { productId: number; quantity: number; price: number }[],
    opts?: { deliveryDate?: string | null; deliveryTime?: string | null; notes?: string | null },
  ): Promise<Order> {
    const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const { data: order, error: orderError } = await getSupabase()
      .from(T)
      .insert({
        user_id: userId,
        address_id: addressId,
        status: 'new',
        total_price: totalPrice,
        delivery_date: opts?.deliveryDate ?? null,
        delivery_time: opts?.deliveryTime ?? null,
        notes: opts?.notes ?? null,
      })
      .select()
      .single();
    if (orderError) throw orderError;

    const orderItems = items.map((i) => ({
      order_id: order.id,
      product_id: i.productId,
      quantity: i.quantity,
      price: i.price,
    }));

    const { error: itemsError } = await getSupabase().from(ITEMS).insert(orderItems);
    if (itemsError) throw itemsError;

    return order as Order;
  },

  async getById(id: number): Promise<OrderWithItems | null> {
    const { data, error } = await getSupabase()
      .from(T)
      .select(`
        *,
        items:order_items(*, product:products(id, name, slug, price, image_url)),
        user:users(id, telegram_id, username, first_name, phone),
        address:addresses(id, label, address_text, latitude, longitude)
      `)
      .eq('id', id)
      .single();
    if (error && error.code !== 'PGRST116') throw error;
    return data as OrderWithItems | null;
  },

  async getByUserId(userId: number): Promise<Order[]> {
    const { data, error } = await getSupabase()
      .from(T).select('*').eq('user_id', userId)
      .order('created_at', { ascending: false }).limit(20);
    if (error) throw error;
    return data ?? [];
  },

  async updateStatus(id: number, status: OrderStatus): Promise<void> {
    const { error } = await getSupabase()
      .from(T).update({ status }).eq('id', id);
    if (error) throw error;
  },

  async getActive(): Promise<OrderWithItems[]> {
    const { data, error } = await getSupabase()
      .from(T)
      .select(`
        *,
        items:order_items(*, product:products(id, name, slug, price)),
        user:users(id, telegram_id, username, first_name, phone),
        address:addresses(id, label, address_text, latitude, longitude)
      `)
      .in('status', ['new', 'confirmed', 'preparing', 'delivering'])
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as OrderWithItems[];
  },
};
