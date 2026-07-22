import { Telegraf } from 'telegraf';
import { ordersRepo } from '../repositories/orders.repo.js';
import { usersRepo } from '../repositories/users.repo.js';
import { ORDER_STATUS_LABELS, type OrderStatus, type OrderWithItems } from '../types/index.js';
import type { BotContext } from '../types/context.js';

function escapeMarkdown(text: string): string {
  return text.replace(/[_*[\]()~`>#+\-=|{}.!]/g, '\\$&');
}

export function orderModule(bot: Telegraf<BotContext>) {
  bot.hears('📦 Мои заказы', async (ctx: BotContext) => {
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
        `Сумма: ${Number(order.total_price).toFixed(2)} \\u20bd`,
        `Дата: ${new Date(order.created_at).toLocaleDateString('ru-RU')}`,
      ];
      if (order.delivery_date) lines.push(`Доставка: ${escapeMarkdown(order.delivery_date)}`);
      if (order.delivery_time) lines.push(`Время: ${escapeMarkdown(order.delivery_time)}`);
      // Prefer snapshot address over live FK
      if (order.delivery_address_text) {
        lines.push(`Адрес: ${escapeMarkdown(order.delivery_address_text)}`);
      }

      await ctx.reply(lines.join('\\n'), { parse_mode: 'MarkdownV2' });
    }
  });

  bot.action(/^order:(\d+)$/, async (ctx) => {
    await ctx.answerCbQuery();
    if (!ctx.match) return;
    const orderId = Number(ctx.match[1]);
    const order = await ordersRepo.getById(orderId) as OrderWithItems | null;
    if (!order) return ctx.reply('Заказ не найден.');

    const statusLabel = ORDER_STATUS_LABELS[order.status as OrderStatus] ?? order.status;
    const lines: string[] = [
      `*Заказ #${order.id}*`,
      `Статус: ${statusLabel}`,
      `Сумма: ${Number(order.total_price).toFixed(2)} \\u20bd`,
    ];
    if (order.delivery_date) lines.push(`Дата доставки: ${escapeMarkdown(order.delivery_date)}`);
    if (order.delivery_time) lines.push(`Время доставки: ${escapeMarkdown(order.delivery_time)}`);
    // Prefer snapshot address over live FK
    if (order.delivery_address_text) {
      const label = order.delivery_address_label ? `${order.delivery_address_label}: ` : '';
      lines.push(`Адрес: ${escapeMarkdown(label + order.delivery_address_text)}`);
    } else if (order.address) {
      lines.push(`Адрес: ${escapeMarkdown(order.address.address_text)}`);
    }
    if (order.customer_phone) {
      lines.push(`Телефон: ${escapeMarkdown(order.customer_phone)}`);
    }

    lines.push('\\n*Товары:*');
    for (const item of order.items) {
      // Prefer snapshot product_name over live FK
      const name = item.product_name ?? item.product?.name ?? 'Товар';
      lines.push(`\\u2022 ${escapeMarkdown(name)} x${item.quantity} — ${(Number(item.price) * item.quantity).toFixed(2)} \\u20bd`);
    }

    return ctx.reply(lines.join('\\n'), { parse_mode: 'MarkdownV2' });
  });
}
