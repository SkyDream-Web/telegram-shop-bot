import { getSupabase } from '../services/supabase.js';
import type { SupportMessage } from '../types/index.js';

const T = 'support_messages';

export const supportRepo = {
  async create(userId: number, message: string): Promise<SupportMessage> {
    const trimmed = message.trim().slice(0, 2000);
    const { data, error } = await getSupabase()
      .from(T)
      .insert({ user_id: userId, message: trimmed })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async reply(id: number, replyText: string): Promise<void> {
    const { error } = await getSupabase()
      .from(T).update({ reply: replyText, is_resolved: true }).eq('id', id);
    if (error) throw error;
  },

  async getUnresolved(): Promise<SupportMessage[]> {
    const { data, error } = await getSupabase()
      .from(T).select('*').eq('is_resolved', false)
      .order('created_at');
    if (error) throw error;
    return data ?? [];
  },

  async getByUserId(userId: number): Promise<SupportMessage[]> {
    const { data, error } = await getSupabase()
      .from(T).select('*').eq('user_id', userId)
      .order('created_at', { ascending: false }).limit(10);
    if (error) throw error;
    return data ?? [];
  },
};
