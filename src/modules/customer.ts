import { Telegraf, Markup } from 'telegraf';
import { usersRepo } from '../repositories/users.repo.js';
import type { BotContext } from '../types/context.js';
import { getSession } from '../types/context.js';
import { validateDisplayName } from '../validators/index.js';

const MAIN_KEYBOARD = Markup.keyboard([
  ['🛍 Каталог', '🔍 Поиск'],
  ['🛒 Корзина', '✅ Оформить заказ'],
  ['📦 Мои заказы'],
  ['📍 Адреса доставки'],
  ['💬 Связаться с менеджером'],
  ['ℹ️ Помощь'],
]).resize();

const NAME_CHOICE_KEYBOARD = Markup.keyboard([
  ['Использовать имя Telegram'],
  ['Ввести другое имя'],
]).resize();

export function customerModule(bot: Telegraf<BotContext>) {
  bot.start(async (ctx: BotContext) => {
    if (!ctx.from) return;
    const session = getSession(ctx);
    session.awaitingAddress = false;
    session.supportMode = false;
    session.awaitingNameChoice = false;
    session.awaitingCustomName = false;

    const user = await usersRepo.findOrCreate(ctx.from.id, ctx.from.username, ctx.from.first_name);

    if (!user.first_name) {
      session.awaitingNameChoice = true;
      await ctx.reply(
        '👋 Добро пожаловать!\n\nКак к вам обращаться?',
        NAME_CHOICE_KEYBOARD,
      );
      return;
    }

    await sendMainMenu(ctx);
  });

  bot.hears('Использовать имя Telegram', async (ctx: BotContext) => {
    const session = getSession(ctx);
    if (!session.awaitingNameChoice) return;

    if (!ctx.from) return;
    const firstName = ctx.from.first_name;
    await usersRepo.updateFirstName(ctx.from.id, firstName);
    session.awaitingNameChoice = false;
    await ctx.reply(`Отлично, буду обращаться к вам как: ${firstName}`);
    await sendMainMenu(ctx);
  });

  bot.hears('Ввести другое имя', async (ctx: BotContext) => {
    const session = getSession(ctx);
    if (!session.awaitingNameChoice) return;

    session.awaitingNameChoice = false;
    session.awaitingCustomName = true;
    await ctx.reply('Введите имя, которое будет использоваться в заказах.');
  });

  bot.on('text', async (ctx: BotContext, next: () => Promise<void>) => {
    const session = getSession(ctx);
    if (!session.awaitingCustomName) return next();

    const msg = ctx.message;
    if (!msg || !('text' in msg)) return next();
    const text = msg.text.trim();
    const result = validateDisplayName(text);

    if (!result.success) {
      const errorMessage = result.error.issues[0].message;
      await ctx.reply(`${errorMessage}\n\nПопробуйте ещё раз.`);
      return;
    }

    if (!ctx.from) return next();

    const name = result.data;
    await usersRepo.updateFirstName(ctx.from.id, name);
    session.awaitingCustomName = false;
    await ctx.reply(`Отлично, буду обращаться к вам как: ${name}`);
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
