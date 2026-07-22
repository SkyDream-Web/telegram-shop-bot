// eslint-disable-next-line @typescript-eslint/no-explicit-any
type WC = any;

import { Scenes, Markup } from 'telegraf';
import { cartsRepo } from '../repositories/carts.repo.js';
import { usersRepo } from '../repositories/users.repo.js';
import { addressesRepo } from '../repositories/addresses.repo.js';
import { ordersRepo } from '../repositories/orders.repo.js';
import { managersRepo } from '../repositories/managers.repo.js';
import type { CartItemWithProduct, Address } from '../types/index.js';

interface CheckoutState {
  items: CartItemWithProduct[];
  addressId: number | null;
  deliveryDate: string | null;
  deliveryTime: string | null;
  awaitingAddress: boolean;
}

function getDateOptions(): { label: string; value: string }[] {
  const now = new Date();
  const options: { label: string; value: string }[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const iso = d.toISOString().split('T')[0];
    const display = d.toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' });
    const prefix = i === 0 ? 'Сегодня' : i === 1 ? 'Завтра' : '';
    options.push({
      label: prefix ? `${prefix} (${display})` : display,
      value: iso,
    });
  }
  return options;
}

function getTimeOptions(): { label: string; value: string }[] {
  return [
    { label: '09:00 — 12:00', value: '09:00 — 12:00' },
    { label: '12:00 — 15:00', value: '12:00 — 15:00' },
    { label: '15:00 — 18:00', value: '15:00 — 18:00' },
    { label: '18:00 — 21:00', value: '18:00 — 21:00' },
    { label: '21:00 — 00:00', value: '21:00 — 00:00' },
  ];
}

function escapeMarkdown(text: string): string {
  return text.replace(/[_*[\]()~`>#+\-=|{}.!]/g, '\\$&');
}

export const checkoutScene = new Scenes.WizardScene(
  'checkout',

  // Step 0: Show cart + address selection
  async (ctx: WC) => {
    if (!ctx.from) {
      await ctx.reply('Ошибка: не удалось определить пользователя.');
      return ctx.wizard.leave();
    }

    const user = await usersRepo.findOrCreate(ctx.from.id);
    const cart = await cartsRepo.getOrCreate(user.id);
    const items = await cartsRepo.getItems(cart.id);

    if (items.length === 0) {
      await ctx.reply('🛒 Корзина пуста. Добавьте товары перед оформлением.');
      return ctx.wizard.leave();
    }

    let total = 0;
    const lines: string[] = ['*📋 Ваш заказ:*\n'];
    for (const item of items) {
      const sub = Number(item.product.price) * item.quantity;
      total += sub;
      lines.push(`• ${item.product.name} x${item.quantity} — ${sub.toFixed(2)} ₽`);
    }
    lines.push(`\n*Итого: ${total.toFixed(2)} ₽*`);

    ctx.wizard.state.items = items;
    ctx.wizard.state.addressId = null;
    ctx.wizard.state.deliveryDate = null;
    ctx.wizard.state.deliveryTime = null;
    ctx.wizard.state.awaitingAddress = false;

    await ctx.reply(lines.join('\n'), { parse_mode: 'Markdown' });

    const addresses = await addressesRepo.getAll(user.id);
    const buttons: any[][] = addresses.map((a) => [
      Markup.button.callback(
        `${a.is_default ? '⭐ ' : ''}${a.label} — ${a.address_text.slice(0, 30)}`,
        `co:addr:${a.id}`,
      ),
    ]);
    buttons.push([Markup.button.callback('➕ Новый адрес', 'co:addr:new')]);
    buttons.push([Markup.button.callback('❌ Отмена', 'co:cancel')]);

    await ctx.reply('📍 Выберите адрес доставки:', Markup.inlineKeyboard(buttons));
  },

  // Step 1: Handle address selection
  async (ctx: WC) => {
    const data = ctx.callbackQuery?.data as string | undefined;

    if (data === 'co:cancel') {
      await ctx.answerCbQuery();
      await ctx.reply('Оформление заказа отменено.');
      return ctx.wizard.leave();
    }

    if (data === 'co:addr:new') {
      await ctx.answerCbQuery();
      ctx.wizard.state.awaitingAddress = true;
      await ctx.reply(
        '📝 Отправьте адрес текстом:\n\nНапример: *ул. Пушкина, д. 10, кв. 5*',
        { parse_mode: 'Markdown' },
      );
      return;
    }

    if (data?.startsWith('co:addr:')) {
      await ctx.answerCbQuery();
      const addrId = Number(data.split(':')[2]);
      ctx.wizard.state.addressId = addrId;
      return showDateSelection(ctx);
    }

    if (ctx.wizard.state.awaitingAddress && ctx.message?.text) {
      const text: string = ctx.message.text;
      if (text.length < 5) {
        await ctx.reply('Адрес слишком короткий. Попробуйте ещё раз.');
        return;
      }
      const user = await usersRepo.findOrCreate(ctx.from.id);
      const addr = await addressesRepo.create(user.id, 'Доставка', text);
      ctx.wizard.state.addressId = addr.id;
      ctx.wizard.state.awaitingAddress = false;
      await ctx.reply(`✅ Адрес сохранён: ${text}`);
      return showDateSelection(ctx);
    }

    if (ctx.message?.location) {
      const loc = ctx.message.location;
      const user = await usersRepo.findOrCreate(ctx.from.id);
      const addr = await addressesRepo.create(
        user.id, 'Геолокация',
        `${loc.latitude}, ${loc.longitude}`,
        { latitude: loc.latitude, longitude: loc.longitude },
      );
      ctx.wizard.state.addressId = addr.id;
      ctx.wizard.state.awaitingAddress = false;
      await ctx.reply('📍 Адрес по геолокации сохранён!');
      return showDateSelection(ctx);
    }
  },

  // Step 2: Handle date selection
  async (ctx: WC) => {
    const data = ctx.callbackQuery?.data as string | undefined;

    if (data === 'co:cancel') {
      await ctx.answerCbQuery();
      await ctx.reply('Оформление заказа отменено.');
      return ctx.wizard.leave();
    }

    if (data?.startsWith('co:date:')) {
      await ctx.answerCbQuery();
      const date = data.split(':').slice(2).join(':');
      ctx.wizard.state.deliveryDate = date;
      return showTimeSelection(ctx);
    }
  },

  // Step 3: Handle time selection
  async (ctx: WC) => {
    const data = ctx.callbackQuery?.data as string | undefined;

    if (data === 'co:cancel') {
      await ctx.answerCbQuery();
      await ctx.reply('Оформление заказа отменено.');
      return ctx.wizard.leave();
    }

    if (data?.startsWith('co:time:')) {
      await ctx.answerCbQuery();
      const time = decodeURIComponent(data.split(':').slice(2).join(':'));
      ctx.wizard.state.deliveryTime = time;
      return showConfirmation(ctx);
    }
  },

  // Step 4: Handle confirmation
  async (ctx: WC) => {
    const data = ctx.callbackQuery?.data as string | undefined;

    if (data === 'co:cancel' || data === 'co:confirm:no') {
      await ctx.answerCbQuery();
      await ctx.reply('Оформление заказа отменено.');
      return ctx.wizard.leave();
    }

    if (data === 'co:confirm:yes') {
      await ctx.answerCbQuery();
      return createOrder(ctx);
    }
  },
);

async function showDateSelection(ctx: WC) {
  const dateOpts = getDateOptions();
  const buttons = dateOpts.map((d) => [
    Markup.button.callback(d.label, `co:date:${d.value}`),
  ]);
  buttons.push([Markup.button.callback('❌ Отмена', 'co:cancel')]);
  await ctx.reply('📅 Выберите дату доставки:', Markup.inlineKeyboard(buttons));
}

async function showTimeSelection(ctx: WC) {
  const timeOpts = getTimeOptions();
  const buttons = timeOpts.map((t) => [
    Markup.button.callback(t.label, `co:time:${encodeURIComponent(t.value)}`),
  ]);
  buttons.push([Markup.button.callback('❌ Отмена', 'co:cancel')]);
  await ctx.reply('⏰ Выберите время доставки:', Markup.inlineKeyboard(buttons));
}

async function showConfirmation(ctx: WC) {
  const state: CheckoutState = ctx.wizard.state;
  const items: CartItemWithProduct[] = state.items;

  let total = 0;
  const itemLines: string[] = [];
  for (const item of items) {
    const sub = Number(item.product.price) * item.quantity;
    total += sub;
    itemLines.push(`  • ${item.product.name} x${item.quantity} — ${sub.toFixed(2)} ₽`);
  }

  let addressText = 'Не указан';
  if (state.addressId) {
    const addr = await addressesRepo.getById(state.addressId);
    if (addr) addressText = addr.address_text;
  }

  const lines: string[] = [
    '*✅ Подтвердите заказ:*\n',
    '*Товары:*',
    ...itemLines,
    '',
    `*Итого: ${total.toFixed(2)} ₽*\n`,
    `📍 Адрес: ${escapeMarkdown(addressText)}`,
    `📅 Дата: ${state.deliveryDate ?? 'Не указана'}`,
    `⏰ Время: ${state.deliveryTime ?? 'Не указано'}`,
  ];

  const buttons = [
    [Markup.button.callback('✅ Подтвердить', 'co:confirm:yes')],
    [Markup.button.callback('❌ Отмена', 'co:confirm:no')],
  ];

  await ctx.reply(lines.join('\n'), {
    parse_mode: 'Markdown',
    ...Markup.inlineKeyboard(buttons),
  });
}

async function createOrder(ctx: WC) {
  const state: CheckoutState = ctx.wizard.state;

  if (!ctx.from) {
    await ctx.reply('Ошибка: не удалось определить пользователя.');
    return ctx.wizard.leave();
  }

  const user = await usersRepo.findOrCreate(ctx.from.id);
  const cart = await cartsRepo.getOrCreate(user.id);

  const orderItems = state.items.map((item: CartItemWithProduct) => ({
    productId: item.product_id,
    quantity: item.quantity,
    price: Number(item.product.price),
  }));

  const order = await ordersRepo.create(user.id, state.addressId, orderItems, {
    deliveryDate: state.deliveryDate,
    deliveryTime: state.deliveryTime,
  });

  await cartsRepo.clearCart(cart.id);

  await ctx.reply(
    `✅ *Заказ #${order.id} создан!*\n\n` +
      `💰 Сумма: ${Number(order.total_price).toFixed(2)} ₽\n` +
      `📅 Дата: ${state.deliveryDate ?? '—'}\n` +
      `⏰ Время: ${state.deliveryTime ?? '—'}\n\n` +
      'Менеджер свяжется с вами для подтверждения.',
    { parse_mode: 'Markdown' },
  );

  await notifyManagers(ctx, order.id, user);

  return ctx.wizard.leave();
}

async function notifyManagers(ctx: WC, orderId: number, user: any) {
  const order = await ordersRepo.getById(orderId);
  if (!order) return;

  const address = order.address;
  const itemLines: string[] = [];
  for (const item of order.items) {
    const name = item.product?.name ?? 'Товар';
    itemLines.push(`  • ${name} x${item.quantity} — ${(Number(item.price) * item.quantity).toFixed(2)} ₽`);
  }

  const managers = await managersRepo.getActive();
  if (managers.length === 0) {
    console.warn('No active managers to notify about order #' + orderId);
    return;
  }

  const msg =
    `🆕 *НОВЫЙ ЗАКАЗ #${order.id}*\n` +
    `\n👤 *Клиент:*` +
    `\n  Имя: ${user.first_name ?? '—'}` +
    `\n  Username: ${user.username ? `@${user.username}` : '—'}` +
    `\n  Telegram ID: ${user.telegram_id}` +
    `\n\n📍 *Адрес:* ${address ? escapeMarkdown(address.address_text) : 'Не указан'}` +
    (address?.latitude && address?.longitude
      ? `\n  📐 Координаты: ${address.latitude}, ${address.longitude}`
      : '') +
    `\n\n📅 *Доставка:*` +
    `\n  Дата: ${order.delivery_date ?? 'Не указана'}` +
    `\n  Время: ${order.delivery_time ?? 'Не указано'}` +
    `\n\n🛒 *Состав заказа:*` +
    `\n${itemLines.join('\n')}` +
    `\n\n💰 *Итого: ${Number(order.total_price).toFixed(2)} ₽*`;

  for (const manager of managers) {
    try {
      await ctx.telegram.sendMessage(String(manager.telegram_id), msg, {
        parse_mode: 'Markdown',
      });
    } catch {
      console.error(`Failed to notify manager ${manager.telegram_id} about order #${orderId}`);
    }
  }
}
