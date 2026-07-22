import { Context, Markup } from 'telegraf';
import { addressesRepo } from '../repositories/addresses.repo.js';
import { usersRepo } from '../repositories/users.repo.js';
import { createOrderFromCart, notifyManager } from './order.js';

export function deliveryModule(bot: any) {
  bot.hears('📍 Адреса доставки', async (ctx: Context) => {
    if (!ctx.from) return;
    const user = await usersRepo.findOrCreate(ctx.from.id);
    const addresses = await addressesRepo.getAll(user.id);

    const buttons: any[][] = addresses.map((a) => [
      Markup.button.callback(`${a.is_default ? '⭐ ' : ''}${a.label}`, `addr:${a.id}`),
    ]);

    buttons.push([Markup.button.callback('➕ Добавить адрес', 'addr:add')]);
    buttons.push([Markup.button.callback('📦 Оформить заказ', 'order:create')]);

    const text =
      addresses.length > 0
        ? 'Выберите адрес доставки или оформите заказ:'
        : 'У вас пока нет адресов. Добавьте адрес или оформите заказ.';

    return ctx.reply(text, Markup.inlineKeyboard(buttons));
  });

  bot.action(/^addr:(\d+)$/, async (ctx: any) => {
    await ctx.answerCbQuery();
    const addrId: number = Number(ctx.match[1]);
    const address = await addressesRepo.getById(addrId);
    if (!address) return ctx.reply('Адрес не найден.');

    const text =
      `📍 *${address.label}*\n` +
      `${address.address_text}\n` +
      (address.latitude && address.longitude
        ? `Координаты: ${address.latitude}, ${address.longitude}`
        : '');

    const buttons = [
      Markup.button.callback('🗑 Удалить', `addr:del:${addrId}`),
    ];

    return ctx.reply(text, { parse_mode: 'Markdown', ...Markup.inlineKeyboard([buttons]) });
  });

  bot.action('addr:add', async (ctx: Context) => {
    await ctx.answerCbQuery();
    await ctx.reply(
      'Отправьте адрес доставки текстом.\n' +
        'Например: *ул. Пушкина, д. 10, кв. 5*\n\n' +
        'Для точного определения — отправьте геолокацию.',
      { parse_mode: 'Markdown' },
    );
  });

  bot.action(/^addr:del:(\d+)$/, async (ctx: any) => {
    await ctx.answerCbQuery();
    const addrId: number = Number(ctx.match[1]);
    await addressesRepo.delete(addrId);
    await ctx.reply('🗑 Адрес удалён.');
  });

  bot.action('order:create', async (ctx: Context) => {
    await ctx.answerCbQuery();
    const order = await createOrderFromCart(ctx);
    if (!order) {
      return ctx.reply('🛒 Корзина пуста. Добавьте товары перед оформлением заказа.');
    }
    await notifyManager(ctx, order);
    await ctx.reply(
      `✅ Заказ *#${order.id}* оформлен!\n` +
        `Сумма: ${order.total_price.toFixed(2)} ₽\n\n` +
        'Менеджер свяжется с вами для подтверждения.',
      { parse_mode: 'Markdown' },
    );
  });
}
