import { Context, Markup } from 'telegraf';
import { supportRepo } from '../repositories/support.repo.js';
import { usersRepo } from '../repositories/users.repo.js';
import { env } from '../config/env.js';

export function supportModule(bot: any) {
  bot.hears('💬 Связаться с менеджером', async (ctx: Context) => {
    return ctx.reply(
      '💬 Напишите ваше сообщение, и мы передадим его менеджеру.\n\n' +
        'Для возврата в главное меню нажмите /start',
    );
  });

  bot.on('text', async (ctx: Context, next: () => Promise<void>) => {
    if (!ctx.from) return next();

    const text = (ctx.message as any)?.text;
    if (!text) return next();

    if (
      text.startsWith('/') ||
      text === '🛍 Каталог' ||
      text === '🛒 Корзина' ||
      text === '📦 Мои заказы' ||
      text === '📍 Адреса доставки' ||
      text === '💬 Связаться с менеджером' ||
      text === 'ℹ️ Помощь'
    ) {
      return next();
    }

    const user = await usersRepo.findOrCreate(ctx.from.id, ctx.from.username, ctx.from.first_name);
    await supportRepo.create(user.id, text);

    await ctx.reply(
      '✅ Ваше сообщение отправлено менеджеру. Ожидайте ответа.',
    );

    if (env.managerChatId) {
      const managerText =
        `💬 *Сообщение от клиента*\n` +
        `Имя: ${user.first_name ?? ''} ${user.username ? `@${user.username}` : ''}\n` +
        `ID: ${user.telegram_id}\n\n` +
        `${text}`;

      try {
        await ctx.telegram.sendMessage(env.managerChatId, managerText, {
          parse_mode: 'Markdown',
        });
      } catch (err) {
        console.error('Failed to notify manager:', err);
      }
    }
  });
}
