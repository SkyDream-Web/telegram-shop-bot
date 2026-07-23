import { getSupabase } from '../services/supabase.js';
import type { User } from '../types/index.js';

const T = 'users';

export const usersRepo = {
  async findOrCreate(telegramId: number, username?: string, firstName?: string): Promise<User> {
    const existing = await usersRepo.getByTelegramId(telegramId);
    if (existing) {
      if (username !== undefined || firstName !== undefined) {
        const update: Record<string, unknown> = {};
        if (username !== undefined) update.username = username;
        if (firstName !== undefined) update.first_name = firstName;
        if (Object.keys(update).length > 0) {
          await getSupabase().from(T).update(update).eq('id', existing.id);
          return (await usersRepo.getById(existing.id))!;
        }
      }
      return existing;
    }

    const { data, error } = await getSupabase()
      .from(T)
      .insert({ telegram_id: telegramId, username: username ?? null, first_name: firstName ?? null })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async getByTelegramId(telegramId: number): Promise<User | null> {
    const { data, error } = await getSupabase()
      .from(T).select('*').eq('telegram_id', telegramId).single();
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async getById(id: number): Promise<User | null> {
    const { data, error } = await getSupabase()
      .from(T).select('*').eq('id', id).single();
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async setPhone(telegramId: number, phone: string): Promise<void> {
    const { error } = await getSupabase()
      .from(T).update({ phone }).eq('telegram_id', telegramId);
    if (error) throw error;
  },

  async updateFirstName(telegramId: number, firstName: string): Promise<void> {
    const { error } = await getSupabase()
      .from(T).update({ first_name: firstName }).eq('telegram_id', telegramId);
    if (error) throw error;
  },
};
