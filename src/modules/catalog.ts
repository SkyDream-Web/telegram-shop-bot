import { Telegraf, Markup } from 'telegraf';
import { categoriesRepo } from '../repositories/categories.repo.js';
import { productsRepo } from '../repositories/products.repo.js';
import { addToCart } from './cart.js';
import type { Product } from '../types/index.js';
import type { BotContext } from '../types/context.js';

function formatProduct(p: Product): string {
  let text = `*${p.name}*\n`;
  if (p.description) text += `${p.description}\n`;
  text += `\n💰 ${Number(p.price).toFixed(2)} ₽`;
  if (p.stock !== undefined) text += `\n📦 В наличии: ${p.stock} шт.`;
  return text;
}

export function catalogModule(bot: Telegraf<BotContext>) {
  bot.hears('🛍 Каталог', async (ctx: BotContext) => {
    const categories = await categoriesRepo.getAll();
    if (categories.length === 0) {
      return ctx.reply('Каталог пока пуст. Загляните позже!');
    }
    const buttons = categories.map((c) => [
      Markup.button.callback(c.name, `cat:${c.slug}`),
    ]);
    return ctx.reply('Выберите категорию:', Markup.inlineKeyboard(buttons));
  });

  bot.action(/^cat:(.+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    if (!ctx.match) return;
    const slug = ctx.match[1];
    const category = await categoriesRepo.getBySlug(slug);
    if (!category) return ctx.reply('Категория не найдена.');

    const products = await productsRepo.getByCategory(category.id);
    if (products.length === 0) {
      return ctx.reply(`В категории «${category.name}» пока нет товаров.`);
    }

    for (const product of products) {
      const caption = formatProduct(product);
      const keyboard = Markup.inlineKeyboard([
        Markup.button.callback('🛒 В корзину', `add:${product.id}`),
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
  });

  bot.action(/^add:(\d+)$/, async (ctx) => {
    if (!ctx.match) return;
    const productId = Number(ctx.match[1]);
    const product = await productsRepo.getById(productId);
    if (!product) {
      await ctx.answerCbQuery('Товар не найден ❌');
      return;
    }
    if (product.stock <= 0) {
      await ctx.answerCbQuery('Товар закончился ❌');
      return;
    }
    await addToCart(ctx, productId);
    await ctx.answerCbQuery(`${product.name} добавлен в корзину ✅`);
  });
}
