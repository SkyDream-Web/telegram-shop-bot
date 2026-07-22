import { getSupabase } from '../services/supabase.js';
import type { Product } from '../types/index.js';

const TABLE = 'products';

export const productsRepo = {
  async getByCategory(categoryId: number): Promise<Product[]> {
    const { data, error } = await getSupabase()
      .from(TABLE)
      .select('*')
      .eq('category_id', categoryId)
      .eq('is_active', true)
      .order('name');
    if (error) throw error;
    return data ?? [];
  },

  async getById(id: number): Promise<Product | null> {
    const { data, error } = await getSupabase()
      .from(TABLE)
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  async search(query: string): Promise<Product[]> {
    const { data, error } = await getSupabase()
      .from(TABLE)
      .select('*')
      .eq('is_active', true)
      .or(`name.ilike.%${query}%,description.ilike.%${query}%`)
      .order('name');
    if (error) throw error;
    return data ?? [];
  },

  async getByTag(tagSlug: string): Promise<Product[]> {
    const { data, error } = await getSupabase()
      .from('product_tags')
      .select('product_id, products(*)')
      .eq('tags.slug', tagSlug)
      .eq('products.is_active', true);
    if (error) throw error;
    return (data?.map((row: any) => row.products).filter(Boolean) ?? []) as Product[];
  },

  async getActive(): Promise<Product[]> {
    const { data, error } = await getSupabase()
      .from(TABLE)
      .select('*')
      .eq('is_active', true)
      .order('name');
    if (error) throw error;
    return data ?? [];
  },
};
