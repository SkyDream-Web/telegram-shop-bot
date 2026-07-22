import { getSupabase } from '../services/supabase.js';
import type { Category } from '../types/index.js';

const T = 'categories';

export const categoriesRepo = {
  async getAll(): Promise<Category[]> {
    const { data, error } = await getSupabase()
      .from(T).select('*').order('sort_order');
    if (error) throw error;
    return data ?? [];
  },

  async getBySlug(slug: string): Promise<Category | null> {
    const { data, error } = await getSupabase()
      .from(T).select('*').eq('slug', slug).single();
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async getById(id: number): Promise<Category | null> {
    const { data, error } = await getSupabase()
      .from(T).select('*').eq('id', id).single();
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },
};
