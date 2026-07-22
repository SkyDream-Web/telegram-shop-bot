import { Telegraf } from 'telegraf';
import { env } from './config/env.js';
import { setupBot } from './bot/setup.js';
import { logger } from './utils/logger.js';
import type { BotContext } from './types/context.js';

if (!env.botToken) {
  logger.error('BOT_TOKEN is not set. Please add it to .env');
  process.exit(1);
}

const bot = new Telegraf<BotContext>(env.botToken);

setupBot(bot);

bot.launch();
logger.info('Bot started successfully');

process.once('SIGINT', () => {
  logger.info('SIGINT received, stopping bot...');
  bot.stop('SIGINT');
});
process.once('SIGTERM', () => {
  logger.info('SIGTERM received, stopping bot...');
  bot.stop('SIGTERM');
});

process.on('uncaughtException', (err) => {
  logger.error('Uncaught exception', err);
});
process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled rejection', reason);
});
