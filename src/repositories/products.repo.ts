import { getSupabase } from '../services/supabase.js';
import type { Product } from '../types/index.js';

const T = 'products';

export const productsRepo = {
  async getByCategory(categoryId: number): Promise<Product[]> {
    const { data, error } = await getSupabase()
      .from(T).select('*')
      .eq('category_id', categoryId).eq('is_active', true)
      .order('name');
    if (error) throw error;
    return data ?? [];
  },

  async getById(id: number): Promise<Product | null> {
    const { data, error } = await getSupabase()
      .from(T).select('*').eq('id', id).single();
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async getByIds(ids: number[]): Promise<Product[]> {
    if (ids.length === 0) return [];
    const { data, error } = await getSupabase()
      .from(T).select('*').in('id', ids).eq('is_active', true);
    if (error) throw error;
    return data ?? [];
  },

  async getActive(): Promise<Product[]> {
    const { data, error } = await getSupabase()
      .from(T).select('*').eq('is_active', true).order('name');
    if (error) throw error;
    return data ?? [];
  },

  async checkStock(items: { productId: number; quantity: number }[]): Promise<{ ok: boolean; errors: string[] }> {
    const errors: string[] = [];
    for (const item of items) {
      const product = await productsRepo.getById(item.productId);
      if (!product) {
        errors.push(`Товар #${item.productId} не найден`);
      } else if (product.stock < item.quantity) {
        errors.push(`"${product.name}": в наличии ${product.stock}, запрошено ${item.quantity}`);
      }
    }
    return { ok: errors.length === 0, errors };
  },

  async decrementStock(productId: number, quantity: number): Promise<void> {
    await getSupabase().rpc('decrement_stock', { p_product_id: productId, p_quantity: quantity });
  },

  async search(query: string): Promise<Product[]> {
    const q = query.trim();
    if (!q) return [];

    const { data: textMatches } = await getSupabase()
      .from(T).select('*').eq('is_active', true)
      .or(`name.ilike.%${q}%,description.ilike.%${q}%`)
      .order('name');

    const { data: tagMatches } = await getSupabase()
      .from('tags').select('id').ilike('name', `%${q}%`);

    const tagIds = tagMatches?.map((t) => t.id) ?? [];
    let tagProducts: Product[] = [];

    if (tagIds.length > 0) {
      const { data: ptRows } = await getSupabase()
        .from('product_tags').select('product_id')
        .in('tag_id', tagIds);

      const productIds = ptRows?.map((r) => r.product_id) ?? [];
      if (productIds.length > 0) {
        const { data } = await getSupabase()
          .from(T).select('*')
          .in('id', productIds).eq('is_active', true);
        tagProducts = data ?? [];
      }
    }

    const seen = new Set<number>();
    const results: Product[] = [];
    for (const p of [...(textMatches ?? []), ...tagProducts]) {
      if (!seen.has(p.id)) {
        seen.add(p.id);
        results.push(p);
      }
    }
    return results;
  },
};
