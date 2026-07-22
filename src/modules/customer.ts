import { Telegraf, Markup } from 'telegraf';
import { usersRepo } from '../repositories/users.repo.js';
import type { BotContext } from '../types/context.js';
import { getSession } from '../types/context.js';

const MAIN_KEYBOARD = {
  keyboard: [
    [{ text: '🛍 Каталог' }, { text: '🔍 Поиск' }],
    [{ text: '🛒 Корзина' }, { text: '✅ Оформить заказ' }],
    [{ text: '📦 Мои заказы' }],
    [{ text: '📍 Адреса доставки' }],
    [{ text: '💬 Связаться с менеджером' }],
    [{ text: 'ℹ️ Помощь' }],
  ],
  resize_keyboard: true,
};

export function customerModule(bot: Telegraf<BotContext>) {
  bot.start(async (ctx: BotContext) => {
    if (!ctx.from) return;
    const session = getSession(ctx);
    session.awaitingAddress = false;
    session.supportMode = false;
    await usersRepo.findOrCreate(ctx.from.id, ctx.from.username, ctx.from.first_name);
    await sendMainMenu(ctx);
  });

  bot.hears('ℹ️ Помощь', async (ctx: BotContext) => {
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

export async function sendMainMenu(ctx: { reply: Function }) {
  return ctx.reply('Выберите действие:', MAIN_KEYBOARD);
}
