import { Context, Markup } from 'telegraf';
import { addressesRepo } from '../repositories/addresses.repo.js';
import { usersRepo } from '../repositories/users.repo.js';

export function deliveryModule(bot: any) {
  bot.hears('📍 Адреса доставки', async (ctx: any) => {
    if (!ctx.from) return;
    if (ctx.session) ctx.session.awaitingAddress = false;

    const user = await usersRepo.findOrCreate(ctx.from.id);
    const addresses = await addressesRepo.getAll(user.id);

    const buttons: any[][] = addresses.map((a) => [
      Markup.button.callback(
        `${a.is_default ? '⭐ ' : ''}${a.label} — ${a.address_text.slice(0, 30)}`,
        `addr:view:${a.id}`,
      ),
    ]);

    buttons.push([Markup.button.callback('➕ Добавить адрес', 'addr:add')]);

    const text =
      addresses.length > 0
        ? '*📍 Ваши адреса доставки:*'
        : 'У вас пока нет адресов. Добавьте первый адрес.';

    return ctx.reply(text, {
      parse_mode: 'Markdown',
      ...Markup.inlineKeyboard(buttons),
    });
  });

  bot.action(/^addr:view:(\d+)$/, async (ctx: any) => {
    await ctx.answerCbQuery();
    const addrId: number = Number(ctx.match[1]);
    const address = await addressesRepo.getById(addrId);
    if (!address) return ctx.reply('Адрес не найден.');

    let text = `*📍 ${address.label}*\n${address.address_text}`;
    if (address.latitude && address.longitude) {
      text += `\n📐 ${Number(address.latitude).toFixed(5)}, ${Number(address.longitude).toFixed(5)}`;
    }

    const buttons = [
      Markup.button.callback('🗑 Удалить', `addr:del:${addrId}`),
    ];

    return ctx.reply(text, {
      parse_mode: 'Markdown',
      ...Markup.inlineKeyboard([buttons]),
    });
  });

  bot.action('addr:add', async (ctx: any) => {
    await ctx.answerCbQuery();
    if (ctx.session) ctx.session.awaitingAddress = true;
    await ctx.reply(
      '📝 Отправьте адрес текстом.\n\nНапример: *ул. Пушкина, д. 10, кв. 5*\n\nИли отправьте геолокацию.',
      { parse_mode: 'Markdown' },
    );
  });

  bot.action(/^addr:del:(\d+)$/, async (ctx: any) => {
    await ctx.answerCbQuery();
    const addrId: number = Number(ctx.match[1]);
    await addressesRepo.delete(addrId);
    await ctx.reply('🗑 Адрес удалён.');
  });

  bot.on('location', async (ctx: any) => {
    if (!ctx.from) return;
    const loc = ctx.message?.location;
    if (!loc) return;

    if (ctx.session) ctx.session.awaitingAddress = false;

    const user = await usersRepo.findOrCreate(ctx.from.id);
    await addressesRepo.create(user.id, 'Геолокация', `${loc.latitude}, ${loc.longitude}`, {
      latitude: loc.latitude,
      longitude: loc.longitude,
    });
    await ctx.reply('📍 Адрес по геолокации сохранён!');
  });
}
