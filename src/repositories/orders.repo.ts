import { getSupabase } from '../services/supabase.js';
import type { Order, OrderStatus, OrderStatusHistory, OrderWithItems } from '../types/index.js';

const T = 'orders';
const ITEMS = 'order_items';
const HISTORY = 'order_status_history';

interface RpcError {
  code?: string;
  message?: string;
}

export const ordersRepo = {
  async createAtomic(
    userId: number,
    addressId: number | null,
    items: { product_id: number; quantity: number }[],
    opts?: { deliveryDate?: string | null; deliveryTime?: string | null; checkoutToken?: string },
  ): Promise<Order> {
    const { data, error } = await getSupabase()
      .rpc('create_order_atomic', {
        p_user_id: userId,
        p_address_id: addressId,
        p_delivery_date: opts?.deliveryDate ?? null,
        p_delivery_time: opts?.deliveryTime ?? null,
        p_items: JSON.stringify(items),
        p_checkout_token: opts?.checkoutToken ?? null,
      });

    if (error) {
      const rpcErr = error as RpcError;
      // unique_violation from race condition on checkout_token — the RPC
      // itself handles this by returning the existing order_id, but if the
      // exception escapes (shouldn't happen with the EXCEPTION handler),
      // treat it as a duplicate and fetch the existing order.
      if (rpcErr.code === '23505' && opts?.checkoutToken) {
        const existing = await ordersRepo.getByCheckoutToken(opts.checkoutToken);
        if (existing) return existing;
      }
      throw error;
    }

    const orderId = Number(data);
    const order = await ordersRepo.getById(orderId);
    if (!order) throw new Error('Order not found after creation');
    return order;
  },

  async getByCheckoutToken(token: string): Promise<OrderWithItems | null> {
    const { data, error } = await getSupabase()
      .from(T)
      .select(`
        *,
        items:${ITEMS}(*, product:products(id, name, slug, price, image_url)),
        user:users(id, telegram_id, username, first_name, phone),
        address:addresses(id, label, address_text, latitude, longitude)
      `)
      .eq('checkout_token', token)
      .single();
    if (error && error.code !== 'PGRST116') throw error;
    return data as OrderWithItems | null;
  },

  async getById(id: number): Promise<OrderWithItems | null> {
    const { data, error } = await getSupabase()
      .from(T)
      .select(`
        *,
        items:${ITEMS}(*, product:products(id, name, slug, price, image_url)),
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

  async updateStatus(id: number, status: OrderStatus, changedBy?: number, notes?: string): Promise<void> {
    const { error } = await getSupabase()
      .from(T).update({ status }).eq('id', id);
    if (error) throw error;

    await getSupabase()
      .from(HISTORY)
      .insert({ order_id: id, status, changed_by: changedBy ?? null, notes: notes ?? null });
  },

  async getStatusHistory(orderId: number): Promise<OrderStatusHistory[]> {
    const { data, error } = await getSupabase()
      .from(HISTORY).select('*')
      .eq('order_id', orderId)
      .order('created_at');
    if (error) throw error;
    return data ?? [];
  },

  async getActive(): Promise<OrderWithItems[]> {
    const { data, error } = await getSupabase()
      .from(T).select(`
        *,
        items:${ITEMS}(*, product:products(id, name, slug, price)),
        user:users(id, telegram_id, username, first_name, phone),
        address:addresses(id, label, address_text, latitude, longitude)
      `)
      .in('status', ['new', 'confirmed', 'preparing', 'delivering'])
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as OrderWithItems[];
  },
};
