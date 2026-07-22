import { Context, Markup } from 'telegraf';
import { ordersRepo } from '../repositories/orders.repo.js';
import { cartsRepo } from '../repositories/carts.repo.js';
import { addressesRepo } from '../repositories/addresses.repo.js';
import { usersRepo } from '../repositories/users.repo.js';
import { env } from '../config/env.js';
import type { Order, OrderStatus, OrderWithItems } from '../types/index.js';

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: '⏳ Ожидает подтверждения',
  confirmed: '✅ Подтверждён',
  preparing: '👨‍🍳 Готовится',
  delivering: '🚚 В доставке',
  completed: '📦 Доставлен',
  cancelled: '❌ Отменён',
};

export async function orderModule(bot: any) {
  bot.hears('📦 Мои заказы', async (ctx: Context) => {
    if (!ctx.from) return;
    const user = await usersRepo.findOrCreate(ctx.from.id);
    const orders = await ordersRepo.getByUserId(user.id);

    if (orders.length === 0) {
      return ctx.reply('📦 У вас пока нет заказов.');
    }

    for (const order of orders.slice(0, 10)) {
      const statusLabel = STATUS_LABELS[order.status as OrderStatus] ?? order.status;
      const text =
        `*Заказ #${order.id}*\n` +
        `Статус: ${statusLabel}\n` +
        `Сумма: ${order.total_price.toFixed(2)} ₽\n` +
        `Дата: ${new Date(order.created_at).toLocaleDateString('ru-RU')}`;

      await ctx.reply(text, { parse_mode: 'Markdown' });
    }
  });

  bot.action(/^order:(\d+)$/, async (ctx: any) => {
    await ctx.answerCbQuery();
    const orderId: number = Number(ctx.match[1]);
    const order = await ordersRepo.getById(orderId);
    if (!order) return ctx.reply('Заказ не найден.');

    const statusLabel = STATUS_LABELS[order.status as OrderStatus] ?? order.status;
    let text =
      `*Заказ #${order.id}*\n` +
      `Статус: ${statusLabel}\n` +
      `Сумма: ${order.total_price.toFixed(2)} ₽\n`;

    if (order.delivery_date) {
      text += `Дата доставки: ${order.delivery_date}\n`;
    }
    if (order.delivery_time) {
      text += `Время доставки: ${order.delivery_time}\n`;
    }
    if (order.address) {
      text += `Адрес: ${order.address.address_text}\n`;
    }

    text += '\n*Товары:*\n';
    for (const item of order.items) {
      text += `• ${item.product?.name ?? 'Товар'} x${item.quantity} — ${(item.price * item.quantity).toFixed(2)} ₽\n`;
    }

    return ctx.reply(text, { parse_mode: 'Markdown' });
  });
}

export async function createOrderFromCart(ctx: Context): Promise<Order | null> {
  if (!ctx.from) return null;

  const user = await usersRepo.findOrCreate(ctx.from.id);
  const cart = await cartsRepo.getOrCreate(user.id);
  const items = await cartsRepo.getItems(cart.id);

  if (items.length === 0) {
    return null;
  }

  const defaultAddress = await addressesRepo.getDefault(user.id);

  const orderItems = items.map((item: { product_id: number; quantity: number; product: { price: number } }) => ({
    productId: item.product_id,
    quantity: item.quantity,
    price: item.product.price,
  }));

  const order = await ordersRepo.create(user.id, defaultAddress?.id ?? null, orderItems);
  await cartsRepo.clearCart(cart.id);
  return order;
}

export async function notifyManager(ctx: Context, order: Order) {
  if (!env.managerChatId) return;

  const user = ctx.from
    ? await usersRepo.findOrCreate(ctx.from.id)
    : null;

  const text =
    `*Новый заказ #${order.id}*\n` +
    `Сумма: ${order.total_price.toFixed(2)} ₽\n` +
    (user
      ? `Клиент: ${user.first_name ?? ''} @${user.username ?? 'нет username'}\n` +
        `Telegram ID: ${user.telegram_id}\n`
      : '');

  try {
    await ctx.telegram.sendMessage(env.managerChatId, text, { parse_mode: 'Markdown' });
  } catch (err) {
    console.error('Failed to notify manager:', err);
  }
}
