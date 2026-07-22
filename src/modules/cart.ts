import { Context, Markup } from 'telegraf';
import { cartsRepo } from '../repositories/carts.repo.js';
import { usersRepo } from '../repositories/users.repo.js';
import type { CartItemWithProduct } from '../types/index.js';

export async function addToCart(ctx: Context, productId: number) {
  if (!ctx.from) return;
  const user = await usersRepo.findOrCreate(ctx.from.id, ctx.from.username, ctx.from.first_name);
  const cart = await cartsRepo.getOrCreate(user.id);
  await cartsRepo.addItem(cart.id, productId);
}

export async function showCart(ctx: Context) {
  if (!ctx.from) return;
  const user = await usersRepo.findOrCreate(ctx.from.id);
  const cart = await cartsRepo.getOrCreate(user.id);
  const items = await cartsRepo.getItems(cart.id);

  if (items.length === 0) {
    return ctx.reply('🛒 Ваша корзина пуста.', {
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
    });
  }

  let total = 0;
  const lines: string[] = ['*🛒 Ваша корзина:*\n'];

  for (const item of items) {
    const subtotal = Number(item.product.price) * item.quantity;
    total += subtotal;
    lines.push(
      `• ${item.product.name} x${item.quantity} — ${subtotal.toFixed(2)} ₽`,
    );
  }

  lines.push(`\n*Итого: ${total.toFixed(2)} ₽*`);

  const buttons: any[][] = items.map((item) => [
    Markup.button.callback(`➖`, `cart:dec:${item.id}`),
    Markup.button.callback(`${item.product.name} (${item.quantity})`, `noop`),
    Markup.button.callback(`➕`, `cart:inc:${item.id}`),
  ]);

  buttons.push([Markup.button.callback('🗑 Очистить корзину', 'cart:clear')]);
  buttons.push([Markup.button.callback('✅ Оформить заказ', 'cart:go_checkout')]);

  return ctx.reply(lines.join('\n'), {
    parse_mode: 'Markdown',
    ...Markup.inlineKeyboard(buttons),
  });
}

export function cartModule(bot: any) {
  bot.hears('🛒 Корзина', showCart);

  bot.action('noop', async (ctx: Context) => {
    await ctx.answerCbQuery();
  });

  bot.action(/^cart:inc:(\d+)$/, async (ctx: any) => {
    await ctx.answerCbQuery();
    const itemId: number = Number(ctx.match[1]);
    const items = await getItemsForUser(ctx);
    const item = items.find((i) => i.id === itemId);
    if (item) {
      await cartsRepo.updateQuantity(itemId, item.quantity + 1);
      await showCart(ctx);
    }
  });

  bot.action(/^cart:dec:(\d+)$/, async (ctx: any) => {
    await ctx.answerCbQuery();
    const itemId: number = Number(ctx.match[1]);
    const items = await getItemsForUser(ctx);
    const item = items.find((i) => i.id === itemId);
    if (item) {
      if (item.quantity <= 1) {
        await cartsRepo.removeItem(itemId);
      } else {
        await cartsRepo.updateQuantity(itemId, item.quantity - 1);
      }
      await showCart(ctx);
    }
  });

  bot.action('cart:clear', async (ctx: Context) => {
    await ctx.answerCbQuery();
    if (!ctx.from) return;
    const user = await usersRepo.findOrCreate(ctx.from.id);
    const cart = await cartsRepo.getOrCreate(user.id);
    await cartsRepo.clearCart(cart.id);
    await ctx.reply('🗑 Корзина очищена.');
  });

  bot.action('cart:go_checkout', async (ctx: Context) => {
    await ctx.answerCbQuery();
    if (!ctx.from) return;
    try {
      await (ctx as any).scene.enter('checkout');
    } catch {
      await ctx.reply('Ошибка запуска оформления. Попробуйте снова.');
    }
  });
}

async function getItemsForUser(ctx: Context): Promise<CartItemWithProduct[]> {
  if (!ctx.from) return [];
  const user = await usersRepo.findOrCreate(ctx.from.id);
  const cart = await cartsRepo.getOrCreate(user.id);
  return cartsRepo.getItems(cart.id);
}
