import dotenv from 'dotenv';

dotenv.config();

export const env = {
  botToken: process.env.BOT_TOKEN || '',
  nodeEnv: process.env.NODE_ENV || 'development',
  supabaseUrl: process.env.SUPABASE_URL || '',
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY || '',
  managerChatId: process.env.MANAGER_CHAT_ID || '',
};
