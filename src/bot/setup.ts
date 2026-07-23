import { Telegraf, Scenes, session } from 'telegraf';
import { customerModule } from '../modules/customer.js';
import { catalogModule } from '../modules/catalog.js';
import { cartModule } from '../modules/cart.js';
import { orderModule } from '../modules/order.js';
import { deliveryModule } from '../modules/delivery.js';
import { supportModule, handleSupportMessage } from '../modules/support.js';
import { searchModule } from '../modules/search.js';
import { healthModule } from '../modules/health.js';
import { checkoutScene } from '../modules/checkout.js';
import { usersRepo } from '../repositories/users.repo.js';
import { checkRateLimit } from '../utils/rate-limit.js';
import { logger } from '../utils/logger.js';
import type { BotContext, SessionData } from '../types/context.js';

export function setupBot(bot: Telegraf<BotContext>) {
  bot.use(session());
  const stage = new Scenes.Stage<BotContext>([checkoutScene]);
  bot.use(stage.middleware());

  // Error handler middleware
  bot.use(async (ctx: BotContext, next: () => Promise<void>) => {
    try {
      await next();
    } catch (err) {
      logger.error('Unhandled bot error', err);
      try {
        await ctx.reply('Произошла ошибка. Попробуйте позже или нажмите /start');
      } catch {
        logger.error('Failed to send error message to user');
      }
    }
  });

  // Rate limiter middleware
  bot.use(async (ctx: BotContext, next: () => Promise<void>) => {
    if (!ctx.from) return next();
    const key = `rl:${ctx.from.id}`;
    if (!checkRateLimit(key, 30, 10_000)) {
      await ctx.reply('Слишком много запросов. Подождите немного.');
      return;
    }
    return next();
  });

  // User loader middleware
  bot.use(async (ctx: BotContext, next: () => Promise<void>) => {
    if (ctx.from) {
      try {
        await usersRepo.findOrCreate(ctx.from.id, ctx.from.username, ctx.from.first_name);
      } catch (err) {
        logger.error('Failed to load user', err);
      }
    }
    return next();
  });

  // Register modules
  customerModule(bot);
  catalogModule(bot);
  searchModule(bot);
  cartModule(bot);
  orderModule(bot);
  deliveryModule(bot);
  supportModule(bot);
  healthModule(bot);

  // Catch-all text handler for support
  bot.on('text', async (ctx, next: () => Promise<void>) => {
    const text = ctx.message.text;
    if (!text) return next();
    if (await handleSupportMessage(ctx as BotContext, text)) return;
    return next();
  });
}
