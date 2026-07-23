import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { env } from '../config/env.js';

let supabase: SupabaseClient;

export function getSupabase(): SupabaseClient {
  if (!supabase) {
    const key = env.supabaseServiceRoleKey || env.supabaseAnonKey;
    if (!env.supabaseUrl || !key) {
      throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set');
    }
    supabase = createClient(env.supabaseUrl, key);
  }
  return supabase;
}
