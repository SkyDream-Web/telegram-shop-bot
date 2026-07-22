import { Telegraf, Markup } from 'telegraf';
import { addressesRepo } from '../repositories/addresses.repo.js';
import { usersRepo } from '../repositories/users.repo.js';
import type { BotContext } from '../types/context.js';
import { getSession } from '../types/context.js';

export function deliveryModule(bot: Telegraf<BotContext>) {
  bot.hears('📍 Адреса доставки', async (ctx: BotContext) => {
    if (!ctx.from) return;
    getSession(ctx).awaitingAddress = false;

    const user = await usersRepo.findOrCreate(ctx.from.id);
    const addresses = await addressesRepo.getAll(user.id);

    const buttons: ReturnType<typeof Markup.button.callback>[][] = addresses.map((a) => [
      Markup.button.callback(
        `${a.is_default ? '⭐ ' : ''}${a.label} — ${a.address_text.slice(0, 30)}`,
        `addr:view:${a.id}`,
      ),
    ]);
    buttons.push([Markup.button.callback('➕ Добавить адрес', 'addr:add')]);

    const text = addresses.length > 0
      ? '*📍 Ваши адреса доставки:*'
      : 'У вас пока нет адресов. Добавьте первый адрес.';

    return ctx.reply(text, {
      parse_mode: 'Markdown',
      ...Markup.inlineKeyboard(buttons),
    });
  });

  bot.action(/^addr:view:(\d+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    if (!ctx.match) return;
    const addrId = Number(ctx.match[1]);
    const address = await addressesRepo.getById(addrId);
    if (!address) return ctx.reply('Адрес не найден.');

    let text = `*📍 ${address.label}*\n${address.address_text}`;
    if (address.latitude && address.longitude) {
      text += `\n📐 ${Number(address.latitude).toFixed(5)}, ${Number(address.longitude).toFixed(5)}`;
    }

    return ctx.reply(text, {
      parse_mode: 'Markdown',
      ...Markup.inlineKeyboard([
        [Markup.button.callback('🗑 Удалить', `addr:del:${addrId}`)],
      ]),
    });
  });

  bot.action('addr:add', async (ctx: BotContext) => {
    await ctx.answerCbQuery();
    getSession(ctx).awaitingAddress = true;
    await ctx.reply(
      '📝 Отправьте адрес текстом.\n\nНапример: *ул. Пушкина, д. 10, кв. 5*\n\nИли отправьте геолокацию.',
      { parse_mode: 'Markdown' },
    );
  });

  bot.action(/^addr:del:(\d+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    if (!ctx.match) return;
    const addrId = Number(ctx.match[1]);
    await addressesRepo.delete(addrId);
    await ctx.reply('🗑 Адрес удалён.');
  });

  bot.on('location', async (ctx) => {
    if (!ctx.from) return;
    const loc = ctx.message.location;
    if (!loc) return;
    getSession(ctx).awaitingAddress = false;

    const user = await usersRepo.findOrCreate(ctx.from.id);
    await addressesRepo.create(user.id, 'Геолокация', `${loc.latitude}, ${loc.longitude}`, {
      latitude: loc.latitude,
      longitude: loc.longitude,
    });
    await ctx.reply('📍 Адрес по геолокации сохранён!');
  });
}
