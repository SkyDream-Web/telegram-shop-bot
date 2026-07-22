import { getSupabase } from '../services/supabase.js';
import type { Manager, ManagerRole } from '../types/index.js';

const T = 'managers';

export const managersRepo = {
  async getActive(): Promise<Manager[]> {
    const { data, error } = await getSupabase()
      .from(T).select('*').eq('is_active', true);
    if (error) throw error;
    return data ?? [];
  },

  async getActiveByRole(role: ManagerRole): Promise<Manager[]> {
    const { data, error } = await getSupabase()
      .from(T).select('*').eq('is_active', true).eq('role', role);
    if (error) throw error;
    return data ?? [];
  },

  async getByTelegramId(telegramId: number): Promise<Manager | null> {
    const { data, error } = await getSupabase()
      .from(T).select('*')
      .eq('telegram_id', telegramId).eq('is_active', true)
      .single();
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async getAll(): Promise<Manager[]> {
    const { data, error } = await getSupabase()
      .from(T).select('*').order('created_at');
    if (error) throw error;
    return data ?? [];
  },

  async getOrderManagers(): Promise<Manager[]> {
    const { data, error } = await getSupabase()
      .from(T).select('*')
      .eq('is_active', true)
      .in('role', ['admin', 'manager']);
    if (error) throw error;
    return data ?? [];
  },

  async getCouriers(): Promise<Manager[]> {
    return managersRepo.getActiveByRole('courier');
  },
};
