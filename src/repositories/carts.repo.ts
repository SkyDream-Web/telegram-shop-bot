import { getSupabase } from '../services/supabase.js';
import type { Cart, CartItem, CartItemWithProduct } from '../types/index.js';

const CARTS = 'carts';
const ITEMS = 'cart_items';

export const cartsRepo = {
  async getOrCreate(userId: number): Promise<Cart> {
    const existing = await cartsRepo.getByUserId(userId);
    if (existing) return existing;

    const { data, error } = await getSupabase()
      .from(CARTS)
      .insert({ user_id: userId })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async getByUserId(userId: number): Promise<Cart | null> {
    const { data, error } = await getSupabase()
      .from(CARTS).select('*').eq('user_id', userId).single();
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async getItems(cartId: number): Promise<CartItemWithProduct[]> {
    const { data, error } = await getSupabase()
      .from(ITEMS)
      .select('*, product:products(id, name, slug, price, image_url, is_active)')
      .eq('cart_id', cartId)
      .order('created_at');
    if (error) throw error;
    return (data ?? []) as CartItemWithProduct[];
  },

  async addItem(cartId: number, productId: number, quantity = 1): Promise<CartItem> {
    const existing = await cartsRepo.getItemByProduct(cartId, productId);

    if (existing) {
      const { data, error } = await getSupabase()
        .from(ITEMS)
        .update({ quantity: existing.quantity + quantity })
        .eq('id', existing.id)
        .select()
        .single();
      if (error) throw error;
      return data;
    }

    const { data, error } = await getSupabase()
      .from(ITEMS)
      .insert({ cart_id: cartId, product_id: productId, quantity })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async updateQuantity(itemId: number, quantity: number): Promise<void> {
    if (quantity <= 0) {
      await cartsRepo.removeItem(itemId);
      return;
    }
    const { error } = await getSupabase()
      .from(ITEMS).update({ quantity }).eq('id', itemId);
    if (error) throw error;
  },

  async removeItem(itemId: number): Promise<void> {
    const { error } = await getSupabase()
      .from(ITEMS).delete().eq('id', itemId);
    if (error) throw error;
  },

  async clearCart(cartId: number): Promise<void> {
    const { error } = await getSupabase()
      .from(ITEMS).delete().eq('cart_id', cartId);
    if (error) throw error;
  },

  async getItemByProduct(cartId: number, productId: number): Promise<CartItem | null> {
    const { data, error } = await getSupabase()
      .from(ITEMS).select('*')
      .eq('cart_id', cartId).eq('product_id', productId)
      .single();
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async getItemCount(cartId: number): Promise<number> {
    const { count, error } = await getSupabase()
      .from(ITEMS).select('*', { count: 'exact', head: true })
      .eq('cart_id', cartId);
    if (error) throw error;
    return count ?? 0;
  },
};
