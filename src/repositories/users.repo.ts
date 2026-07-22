import { getSupabase } from '../services/supabase.js';
import type { User } from '../types/index.js';

const TABLE = 'users';

export const usersRepo = {
  async findOrCreate(telegramId: number, username?: string, firstName?: string): Promise<User> {
    const existing = await this.getByTelegramId(telegramId);
    if (existing) {
      if (username || firstName) {
        await getSupabase()
          .from(TABLE)
          .update({ username: username ?? existing.username, first_name: firstName ?? existing.first_name })
          .eq('id', existing.id);
        return (await this.getById(existing.id))!;
      }
      return existing;
    }

    const { data, error } = await getSupabase()
      .from(TABLE)
      .insert({ telegram_id: telegramId, username, first_name: firstName })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async getByTelegramId(telegramId: number): Promise<User | null> {
    const { data, error } = await getSupabase()
      .from(TABLE)
      .select('*')
      .eq('telegram_id', telegramId)
      .single();
    if (error && error.code !== 'PGRST116') throw error;
    return data;
  },

  async getById(id: number): Promise<User | null> {
    const { data, error } = await getSupabase()
      .from(TABLE)
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  },

  async setPhone(telegramId: number, phone: string): Promise<void> {
    const { error } = await getSupabase()
      .from(TABLE)
      .update({ phone })
      .eq('telegram_id', telegramId);
    if (error) throw error;
  },
};
