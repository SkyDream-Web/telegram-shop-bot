import { Context, Markup } from 'telegraf';
import { usersRepo } from '../repositories/users.repo.js';

export function customerModule(bot: any) {
  bot.start(async (ctx: any) => {
    if (!ctx.from) return;
    if (ctx.session) {
      ctx.session.awaitingAddress = false;
      ctx.session.supportMode = false;
    }
    await usersRepo.findOrCreate(ctx.from.id, ctx.from.username, ctx.from.first_name);
    await sendMainMenu(ctx);
  });

  bot.hears('ℹ️ Помощь', (ctx: Context) => {
    return ctx.reply(
      '*Как пользоваться ботом:*\n\n' +
        '1. 🛍 *Каталог* — просмотр товаров по категориям\n' +
        '2. 🔍 *Поиск* — поиск товаров по названию, описанию и тегам\n' +
        '3. 🛒 *Корзина* — добавленные товары, изменение количества, удаление\n' +
        '4. ✅ *Оформить заказ* — оформление с выбором адреса, даты и времени\n' +
        '5. 📦 *Мои заказы* — история ваших заказов\n' +
        '6. 📍 *Адреса доставки* — управление сохранёнными адресами\n' +
        '7. 💬 *Связаться с менеджером* — задать вопрос\n\n' +
        'Для добавления товара в корзину нажмите «🛒 В корзину» в каталоге.',
      { parse_mode: 'Markdown' },
    );
  });
}

export async function sendMainMenu(ctx: Context) {
  return ctx.reply(
    'Выберите действие:',
    {
      reply_markup: {
        keyboard: [
          [{ text: '🛍 Каталог' }, { text: '🔍 Поиск' }],
          [{ text: '🛒 Корзина' }, { text: '✅ Оформить заказ' }],
          [{ text: '📦 Мои заказы' }],
          [{ text: '📍 Адреса доставки' }],
          [{ text: '💬 Связаться с менеджером' }],
          [{ text: 'ℹ️ Помощь' }],
        ],
        resize_keyboard: true,
      },
    },
  );
}
