import { Context, Markup } from 'telegraf';
import { usersRepo } from '../repositories/users.repo.js';
import { addressesRepo } from '../repositories/addresses.repo.js';

export async function customerModule(bot: any) {
  bot.start(async (ctx: Context) => {
    if (!ctx.from) return;
    await usersRepo.findOrCreate(ctx.from.id, ctx.from.username, ctx.from.first_name);

    return ctx.reply(
      'Добро пожаловать! 🛍\n\nВыберите действие:',
      {
        reply_markup: {
          keyboard: [
            [{ text: '🛍 Каталог' }],
            [{ text: '🛒 Корзина' }],
            [{ text: '📦 Мои заказы' }],
            [{ text: '📍 Адреса доставки' }],
            [{ text: '💬 Связаться с менеджером' }],
            [{ text: 'ℹ️ Помощь' }],
          ],
          resize_keyboard: true,
        },
      },
    );
  });

  bot.hears('ℹ️ Помощь', (ctx: Context) => {
    return ctx.reply(
      '*Как пользоваться ботом:*\n\n' +
        '1. 🛍 *Каталог* — просмотр товаров по категориям\n' +
        '2. 🛒 *Корзина* — добавленные товары\n' +
        '3. 📦 *Мои заказы* — история ваших заказов\n' +
        '4. 📍 *Адреса доставки* — управление адресами и оформление заказа\n' +
        '5. 💬 *Связаться с менеджером* — задать вопрос\n\n' +
        'Для добавления товара в корзину нажмите кнопку «🛒 В корзину» в каталоге.',
      { parse_mode: 'Markdown' },
    );
  });
}
