import { Telegraf, Markup } from 'telegraf';
import { cartsRepo } from '../repositories/carts.repo.js';
import { usersRepo } from '../repositories/users.repo.js';
import type { CartItemWithProduct } from '../types/index.js';
import type { BotContext } from '../types/context.js';

const CART_KEYBOARD = [
  [{ text: '🛍 Каталог' }, { text: '🔍 Поиск' }],
  [{ text: '🛒 Корзина' }, { text: '✅ Оформить заказ' }],
  [{ text: '📦 Мои заказы' }],
  [{ text: '📍 Адреса доставки' }],
  [{ text: '💬 Связаться с менеджером' }],
  [{ text: 'ℹ️ Помощь' }],
];

export async function addToCart(ctx: BotContext, productId: number) {
  if (!ctx.from) return;
  const user = await usersRepo.findOrCreate(ctx.from.id, ctx.from.username, ctx.from.first_name);
  const cart = await cartsRepo.getOrCreate(user.id);
  await cartsRepo.addItem(cart.id, productId);
}

export async function showCart(ctx: BotContext) {
  if (!ctx.from) return;
  const user = await usersRepo.findOrCreate(ctx.from.id);
  const cart = await cartsRepo.getOrCreate(user.id);
  const items = await cartsRepo.getItems(cart.id);

  if (items.length === 0) {
    return ctx.reply('🛒 Ваша корзина пуста.', {
      reply_markup: { keyboard: CART_KEYBOARD, resize_keyboard: true },
    });
  }

  let total = 0;
  const lines: string[] = ['*🛒 Ваша корзина:*\n'];

  for (const item of items) {
    const subtotal = Number(item.product.price) * item.quantity;
    total += subtotal;
    lines.push(`• ${item.product.name} x${item.quantity} — ${subtotal.toFixed(2)} ₽`);
  }

  lines.push(`\n*Итого: ${total.toFixed(2)} ₽*`);

  const buttons: ReturnType<typeof Markup.button.callback>[][] = items.map((item) => [
    Markup.button.callback('➖', `cart:dec:${item.id}`),
    Markup.button.callback(`${item.product.name} (${item.quantity})`, 'noop'),
    Markup.button.callback('➕', `cart:inc:${item.id}`),
  ]);

  buttons.push([Markup.button.callback('🗑 Очистить корзину', 'cart:clear')]);
  buttons.push([Markup.button.callback('✅ Оформить заказ', 'cart:go_checkout')]);

  return ctx.reply(lines.join('\n'), {
    parse_mode: 'Markdown',
    ...Markup.inlineKeyboard(buttons),
  });
}

export function cartModule(bot: Telegraf<BotContext>) {
  bot.hears('🛒 Корзина', showCart);

  bot.action('noop', async (ctx) => {
    await ctx.answerCbQuery();
  });

  bot.action(/^cart:inc:(\d+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    if (!ctx.match) return;
    const itemId = Number(ctx.match[1]);
    const items = await getItemsForUser(ctx);
    const item = items.find((i) => i.id === itemId);
    if (item) {
      await cartsRepo.updateQuantity(itemId, item.quantity + 1);
      await showCart(ctx);
    }
  });

  bot.action(/^cart:dec:(\d+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    if (!ctx.match) return;
    const itemId = Number(ctx.match[1]);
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

  bot.action('cart:clear', async (ctx) => {
    await ctx.answerCbQuery();
    if (!ctx.from) return;
    const user = await usersRepo.findOrCreate(ctx.from.id);
    const cart = await cartsRepo.getOrCreate(user.id);
    await cartsRepo.clearCart(cart.id);
    await ctx.reply('🗑 Корзина очищена.');
  });

  bot.action('cart:go_checkout', async (ctx) => {
    await ctx.answerCbQuery();
    if (!ctx.from) return;
    try {
      await ctx.scene.enter('checkout');
    } catch {
      await ctx.reply('Ошибка запуска оформления. Попробуйте снова.');
    }
  });
}

async function getItemsForUser(ctx: BotContext): Promise<CartItemWithProduct[]> {
  if (!ctx.from) return [];
  const user = await usersRepo.findOrCreate(ctx.from.id);
  const cart = await cartsRepo.getOrCreate(user.id);
  return cartsRepo.getItems(cart.id);
}
