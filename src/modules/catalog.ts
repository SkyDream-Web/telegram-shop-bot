import { Context, Markup } from 'telegraf';
import { categoriesRepo } from '../repositories/categories.repo.js';
import { productsRepo } from '../repositories/products.repo.js';
import { addToCart } from './cart.js';
import type { Product } from '../types/index.js';

export function catalogModule(bot: any) {
  bot.hears('🛍 Каталог', async (ctx: Context) => {
    const categories = await categoriesRepo.getAll();
    if (categories.length === 0) {
      return ctx.reply('Каталог пока пуст. Загляните позже!');
    }
    const buttons = categories.map((c) => [
      Markup.button.callback(c.name, `cat:${c.slug}`),
    ]);
    return ctx.reply('Выберите категорию:', Markup.inlineKeyboard(buttons));
  });

  bot.action(/^cat:(.+)$/, async (ctx: any) => {
    await ctx.answerCbQuery();
    const slug: string = ctx.match[1];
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

  bot.action(/^add:(\d+)$/, async (ctx: any) => {
    const productId: number = Number(ctx.match[1]);
    const product = await productsRepo.getById(productId);
    if (!product) {
      await ctx.answerCbQuery('Товар не найден ❌');
      return;
    }
    await addToCart(ctx, productId);
    await ctx.answerCbQuery(`${product.name} добавлен в корзину ✅`);
  });
}

function formatProduct(p: Product): string {
  let text = `*${p.name}*\n`;
  if (p.description) text += `${p.description}\n`;
  text += `\n💰 ${Number(p.price).toFixed(2)} ₽`;
  return text;
}
