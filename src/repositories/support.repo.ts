import { getSupabase } from '../services/supabase.js';
import type { SupportMessage } from '../types/index.js';

const TABLE = 'support_messages';

export const supportRepo = {
  async create(userId: number, message: string): Promise<SupportMessage> {
    const { data, error } = await getSupabase()
      .from(TABLE)
      .insert({ user_id: userId, message })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async reply(id: number, replyText: string): Promise<void> {
    const { error } = await getSupabase()
      .from(TABLE)
      .update({ reply: replyText, is_resolved: true })
      .eq('id', id);
    if (error) throw error;
  },

  async getUnresolved(): Promise<SupportMessage[]> {
    const { data, error } = await getSupabase()
      .from(TABLE)
      .select('*')
      .eq('is_resolved', false)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data ?? [];
  },

  async getByUserId(userId: number): Promise<SupportMessage[]> {
    const { data, error } = await getSupabase()
      .from(TABLE)
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },
};
