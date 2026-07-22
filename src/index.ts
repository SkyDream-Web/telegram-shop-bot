import { Telegraf, Scenes } from 'telegraf';
import { env } from './config/env.js';
import { setupBot } from './bot/setup.js';

if (!env.botToken) {
  console.error('BOT_TOKEN is not set. Please add it to .env');
  process.exit(1);

}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const bot = new Telegraf<any>(env.botToken);

setupBot(bot);

bot.launch();
console.log('Bot started successfully');

process.once('SIGINT', () => bot.stop('SIGINT'));
process.once('SIGTERM', () => bot.stop('SIGTERM'));
