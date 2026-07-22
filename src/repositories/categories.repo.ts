import { getSupabase } from '../services/supabase.js';
import type { Category } from '../types/index.js';

const TABLE = 'categories';

export const categoriesRepo = {
  async getAll(): Promise<Category[]> {
    const { data, error } = await getSupabase()
      .from(TABLE)
      .select('*')
      .order('sort_order', { ascending: true });
    if (error) throw error;
    return data ?? [];
  },

  async getBySlug(slug: string): Promise<Category | null> {
    const { data, error } = await getSupabase()
      .from(TABLE)
      .select('*')
      .eq('slug', slug)
      .single();
    if (error) throw error;
    return data;
  },

  async getById(id: number): Promise<Category | null> {
    const { data, error } = await getSupabase()
      .from(TABLE)
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },
};
