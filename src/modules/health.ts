import { Telegraf } from 'telegraf';
import { getSupabase } from '../services/supabase.js';
import { logger } from '../utils/logger.js';
import type { BotContext } from '../types/context.js';

export function healthModule(bot: Telegraf<BotContext>) {
  bot.command('health', async (ctx: BotContext) => {
    const checks: string[] = [];

    // Supabase connection
    try {
      const start = Date.now();
      const { error } = await getSupabase().from('users').select('id', { count: 'exact', head: true });
      const latency = Date.now() - start;
      if (error) {
        checks.push(`❌ Supabase: ${error.message}`);
      } else {
        checks.push(`✅ Supabase: подключено (${latency}ms)`);
      }
    } catch (err) {
      checks.push(`❌ Supabase: ${err instanceof Error ? err.message : 'ошибка'}`);
    }

    // Storage check
    try {
      const { error } = await getSupabase().storage.listBuckets();
      if (error) {
        checks.push(`❌ Storage: ${error.message}`);
      } else {
        checks.push('✅ Storage: доступен');
      }
    } catch (err) {
      checks.push(`❌ Storage: ${err instanceof Error ? err.message : 'ошибка'}`);
    }

    // Memory
    const mem = process.memoryUsage();
    const heapMB = (mem.heapUsed / 1024 / 1024).toFixed(1);
    checks.push(`ℹ️ Память: ${heapMB} MB`);

    // Uptime
    const uptime = Math.floor(process.uptime());
    const mins = Math.floor(uptime / 60);
    const secs = uptime % 60;
    checks.push(`ℹ️ Аптайм: ${mins}м ${secs}с`);

    logger.info(`Health check requested by ${ctx.from?.id}`);

    return ctx.reply(
      `*🏥 Health Check*\n\n${checks.join('\n')}`,
      { parse_mode: 'Markdown' },
    );
  });
}
