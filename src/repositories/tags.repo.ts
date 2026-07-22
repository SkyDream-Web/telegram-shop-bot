import { getSupabase } from '../services/supabase.js';
import type { Tag } from '../types/index.js';

const T = 'tags';

export const tagsRepo = {
  async getAll(): Promise<Tag[]> {
    const { data, error } = await getSupabase()
      .from(T).select('*').order('name');
    if (error) throw error;
    return data ?? [];
  },

  async getBySlug(slug: string): Promise<Tag | null> {
    const { data, error } = await getSupabase()
      .from(T).select('*').eq('slug', slug).single();
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async getById(id: number): Promise<Tag | null> {
    const { data, error } = await getSupabase()
      .from(T).select('*').eq('id', id).single();
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async search(query: string): Promise<Tag[]> {
    const { data, error } = await getSupabase()
      .from(T).select('*').ilike('name', `%${query}%`).order('name');
    if (error) throw error;
    return data ?? [];
  },
};
