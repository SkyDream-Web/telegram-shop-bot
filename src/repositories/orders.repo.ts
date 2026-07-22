import { getSupabase } from '../services/supabase.js';
import type { Order, OrderItem, OrderWithItems } from '../types/index.js';

const TABLE = 'orders';
const ITEMS = 'order_items';

export const ordersRepo = {
  async create(
    userId: number,
    addressId: number | null,
    items: { productId: number; quantity: number; price: number }[],
    opts?: { deliveryDate?: string; deliveryTime?: string; notes?: string },
  ): Promise<Order> {
    const totalPrice = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

    const { data: order, error: orderError } = await getSupabase()
      .from(TABLE)
      .insert({
        user_id: userId,
        address_id: addressId,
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

    const { error: itemsError } = await getSupabase()
      .from(ITEMS)
      .insert(orderItems);
    if (itemsError) throw itemsError;

    return order;
  },

  async getById(id: number): Promise<OrderWithItems | null> {
    const { data: order, error } = await getSupabase()
      .from(TABLE)
      .select('*, items:order_items(*, product:products(*)), user:users(*), address:addresses(*)')
      .eq('id', id)
      .single();
    if (error) throw error;
    return order as OrderWithItems;
  },

  async getByUserId(userId: number): Promise<Order[]> {
    const { data, error } = await getSupabase()
      .from(TABLE)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async updateStatus(id: number, status: Order['status']): Promise<void> {
    const { error } = await getSupabase()
      .from(TABLE)
      .update({ status })
      .eq('id', id);
    if (error) throw error;
  },

  async getPending(): Promise<OrderWithItems[]> {
    const { data, error } = await getSupabase()
      .from(TABLE)
      .select('*, items:order_items(*, product:products(*)), user:users(*), address:addresses(*)')
      .in('status', ['pending', 'confirmed', 'preparing'])
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as OrderWithItems[];
  },
};
