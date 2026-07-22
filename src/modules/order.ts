import { Context } from 'telegraf';
import { ordersRepo } from '../repositories/orders.repo.js';
import { usersRepo } from '../repositories/users.repo.js';
import { ORDER_STATUS_LABELS, type OrderStatus } from '../types/index.js';

export function orderModule(bot: any) {
  bot.hears('📦 Мои заказы', async (ctx: Context) => {
    if (!ctx.from) return;
    const user = await usersRepo.findOrCreate(ctx.from.id);
    const orders = await ordersRepo.getByUserId(user.id);

    if (orders.length === 0) {
      return ctx.reply('📦 У вас пока нет заказов.');
    }

    for (const order of orders.slice(0, 10)) {
      const statusLabel = ORDER_STATUS_LABELS[order.status as OrderStatus] ?? order.status;
      const lines: string[] = [
        `*Заказ #${order.id}*`,
        `Статус: ${statusLabel}`,
        `Сумма: ${Number(order.total_price).toFixed(2)} ₽`,
        `Дата: ${new Date(order.created_at).toLocaleDateString('ru-RU')}`,
      ];

      if (order.delivery_date) {
        lines.push(`Доставка: ${order.delivery_date}`);
      }
      if (order.delivery_time) {
        lines.push(`Время: ${order.delivery_time}`);
      }

      await ctx.reply(lines.join('\n'), { parse_mode: 'Markdown' });
    }
  });

  bot.action(/^order:(\d+)$/, async (ctx: any) => {
    await ctx.answerCbQuery();
    const orderId: number = Number(ctx.match[1]);
    const order = await ordersRepo.getById(orderId);
    if (!order) return ctx.reply('Заказ не найден.');

    const statusLabel = ORDER_STATUS_LABELS[order.status as OrderStatus] ?? order.status;
    const lines: string[] = [
      `*Заказ #${order.id}*`,
      `Статус: ${statusLabel}`,
      `Сумма: ${Number(order.total_price).toFixed(2)} ₽`,
    ];

    if (order.delivery_date) {
      lines.push(`Дата доставки: ${order.delivery_date}`);
    }
    if (order.delivery_time) {
      lines.push(`Время доставки: ${order.delivery_time}`);
    }
    if (order.address) {
      lines.push(`Адрес: ${order.address.address_text}`);
    }

    lines.push('\n*Товары:*');
    for (const item of order.items) {
      lines.push(`• ${item.product?.name ?? 'Товар'} x${item.quantity} — ${(Number(item.price) * item.quantity).toFixed(2)} ₽`);
    }

    return ctx.reply(lines.join('\n'), { parse_mode: 'Markdown' });
  });
}
