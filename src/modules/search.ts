import { Telegraf, Markup } from 'telegraf';
import { productsRepo } from '../repositories/products.repo.js';
import { addToCart } from './cart.js';
import { validateSearchQuery } from '../validators/index.js';
import type { BotContext } from '../types/context.js';
import { getSession } from '../types/context.js';

export function searchModule(bot: Telegraf<BotContext>) {
  bot.hears('🔍 Поиск', async (ctx) => {
    return ctx.reply(
      '🔍 Введите запрос для поиска товаров:\n\n' +
        'Можно искать по названию, описанию и тегам.\n' +
        'Для возврата нажмите /start',
    );
  });

  bot.action('search:start', async (ctx) => {
    await ctx.answerCbQuery();
    return ctx.reply(
      '🔍 Введите запрос для поиска товаров:\n\n' +
        'Можно искать по названию, описанию и тегам.\n' +
        'Для возврата нажмите /start',
    );
  });

  bot.action(/^search:add:(\d+)$/, async (ctx) => {
    if (!ctx.match) return;
    const productId = Number(ctx.match[1]);
    await addToCart(ctx, productId);
    await ctx.answerCbQuery('Добавлено в корзину ✅');
  });

  bot.on('text', async (ctx, next: () => Promise<void>) => {
    if (!ctx.from) return next();
    const text = ctx.message.text;
    if (!text) return next();

    if (text.startsWith('/') || isMenuButton(text)) return next();
    if (getSession(ctx).awaitingAddress) return next();
    if (getSession(ctx).supportMode) return next();

    const validation = validateSearchQuery(text);
    if (!validation.success) {
      await ctx.reply(validation.error.issues[0].message);
      return;
    }

    await performSearch(ctx, validation.data);
  });
}

async function performSearch(ctx: BotContext, query: string) {
  const results = await productsRepo.search(query);

  if (results.length === 0) {
    return ctx.reply(
      `По запросу «${query}» ничего не найдено.`,
      Markup.inlineKeyboard([
        [Markup.button.callback('🔍 Новый поиск', 'search:start')],
      ]),
    );
  }

  await ctx.reply(`Найдено ${results.length} товаров по запросу «${query}»:`);

  for (const product of results) {
    let caption = `*${product.name}*\n`;
    if (product.description) caption += `${product.description}\n`;
    caption += `\n💰 ${Number(product.price).toFixed(2)} ₽`;
    caption += `\n📦 В наличии: ${product.stock} шт.`;

    const keyboard = Markup.inlineKeyboard([
      Markup.button.callback('🛒 В корзину', `search:add:${product.id}`),
    ]);

    if (product.image_url) {
      await ctx.replyWithPhoto(product.image_url, {
        caption,
        parse_mode: 'Markdown',
        ...keyboard,
      });
    } else {
      await ctx.reply(caption, { parse_mode: 'Markdown', ...keyboard });
    }
  }
}

const MENU_BUTTONS = [
  '🛍 Каталог', '🔍 Поиск', '🛒 Корзина', '✅ Оформить заказ',
  '📦 Мои заказы', '📍 Адреса доставки', '💬 Связаться с менеджером',
  'ℹ️ Помощь',
];

function isMenuButton(text: string): boolean {
  return MENU_BUTTONS.includes(text);
}
