import { getSupabase } from '../services/supabase.js';
import type { Address } from '../types/index.js';

const TABLE = 'addresses';

export const addressesRepo = {
  async getAll(userId: number): Promise<Address[]> {
    const { data, error } = await getSupabase()
      .from(TABLE)
      .select('*')
      .eq('user_id', userId)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async getById(id: number): Promise<Address | null> {
    const { data, error } = await getSupabase()
      .from(TABLE)
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  async getDefault(userId: number): Promise<Address | null> {
    const { data, error } = await getSupabase()
      .from(TABLE)
      .select('*')
      .eq('user_id', userId)
      .eq('is_default', true)
      .single();
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async create(
    userId: number,
    label: string,
    addressText: string,
    opts?: { latitude?: number; longitude?: number; isDefault?: boolean },
  ): Promise<Address> {
    if (opts?.isDefault) {
      await getSupabase()
        .from(TABLE)
        .update({ is_default: false })
        .eq('user_id', userId);
    }

    const { data, error } = await getSupabase()
      .from(TABLE)
      .insert({
        user_id: userId,
        label,
        address_text: addressText,
        latitude: opts?.latitude ?? null,
        longitude: opts?.longitude ?? null,
        is_default: opts?.isDefault ?? false,
      })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async delete(id: number): Promise<void> {
    const { error } = await getSupabase()
      .from(TABLE)
      .delete()
      .eq('id', id);
    if (error) throw error;
  },
};
