import { Scenes, Markup } from 'telegraf';
import { randomUUID } from 'node:crypto';
import { cartsRepo } from '../repositories/carts.repo.js';
import { usersRepo } from '../repositories/users.repo.js';
import { addressesRepo } from '../repositories/addresses.repo.js';
import { ordersRepo } from '../repositories/orders.repo.js';
import { managersRepo } from '../repositories/managers.repo.js';
import { logger } from '../utils/logger.js';
import { deliveryDateSchema, deliveryTimeSchema } from '../validators/index.js';
import type { CartItemWithProduct, User, Address, OrderWithItems } from '../types/index.js';
import type { BotContext } from '../types/context.js';

// --- State & Types ---

export interface CheckoutState {
  items: CartItemWithProduct[];
  addressId: number | null;
  deliveryDate: string | null;
  deliveryTime: string | null;
  awaitingAddress: boolean;
  confirming: boolean;
  orderCreated: boolean;
  checkoutToken: string;
  startedAt: number;
}

const SCENE_TTL_MS = 15 * 60 * 1000; // 15 minutes

function initState(): CheckoutState {
  return {
    items: [],
    addressId: null,
    deliveryDate: null,
    deliveryTime: null,
    awaitingAddress: false,
    confirming: false,
    orderCreated: false,
    checkoutToken: randomUUID(),
    startedAt: Date.now(),
  };
}

function getState(ctx: BotContext): CheckoutState {
  return ctx.wizard.state as CheckoutState;
}

type WritableWizard = { state: CheckoutState };
function setWizardState(ctx: BotContext, state: CheckoutState): void {
  (ctx.wizard as WritableWizard).state = state;
}

// --- Type Guards ---

function getCallbackData(ctx: BotContext): string | undefined {
  const cq = ctx.callbackQuery;
  if (!cq) return undefined;
  if (!('data' in cq)) return undefined;
  if (typeof cq.data !== 'string') return undefined;
  return cq.data;
}

function isTextMessage(ctx: BotContext): ctx is BotContext & { message: { text: string } } {
  const msg = ctx.message;
  if (!msg || !('text' in msg)) return false;
  const text = (msg as { text?: unknown }).text;
  return typeof text === 'string';
}

function isLocationMessage(ctx: BotContext): ctx is BotContext & { message: { location: { latitude: number; longitude: number } } } {
  return !!ctx.message && 'location' in ctx.message;
}

// --- Escaping ---

function escapeMarkdown(text: string): string {
  return text.replace(/[_*[\]()~`>#+\-=|{}.!]/g, '\\$&');
}

// --- Date / Time helpers ---

function getDateOptions(): { label: string; value: string }[] {
  const now = new Date();
  const options: { label: string; value: string }[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    const iso = d.toISOString().split('T')[0];
    const display = d.toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' });
    const prefix = i === 0 ? 'Сегодня' : i === 1 ? 'Завтра' : '';
    options.push({ label: prefix ? `${prefix} (${display})` : display, value: iso });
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

function isValidDate(value: string): boolean {
  return getDateOptions().some((d) => d.value === value);
}

function isValidTime(value: string): boolean {
  return getTimeOptions().some((t) => t.value === value);
}

// --- TTL check ---

function isExpired(state: CheckoutState): boolean {
  return Date.now() - state.startedAt > SCENE_TTL_MS;
}

// --- Step functions (exported for testing) ---

export async function step0_cartSummary(ctx: BotContext) {
    if (!ctx.from) {
      await ctx.reply('Ошибка: не удалось определить пользователя.');
      return ctx.scene.leave();
    }

    const state = initState();
    setWizardState(ctx, state);

    try {
      const user = await usersRepo.findOrCreate(ctx.from.id);
      const cart = await cartsRepo.getOrCreate(user.id);
      const items = await cartsRepo.getItems(cart.id);

      if (items.length === 0) {
        await ctx.reply('Корзина пуста. Добавьте товары перед оформлением.');
        return ctx.scene.leave();
      }

      let total = 0;
      const lines: string[] = ['*Ваш заказ:*\\n'];
      for (const item of items) {
        const sub = Number(item.product.price) * item.quantity;
        total += sub;
        lines.push(`\\u2022 ${escapeMarkdown(item.product.name)} x${item.quantity} — ${sub.toFixed(2)} \\u20bd`);
      }
      lines.push(`\\n*Итого: ${total.toFixed(2)} \\u20bd*`);

      state.items = items;

      await ctx.reply(lines.join('\\n'), { parse_mode: 'MarkdownV2' });

      const addresses = await addressesRepo.getAll(user.id);
      const buttons: ReturnType<typeof Markup.button.callback>[][] = addresses.map((a) => [
        Markup.button.callback(
          `${a.is_default ? '\\u2b50 ' : ''}${escapeMarkdown(a.label)} — ${escapeMarkdown(a.address_text.slice(0, 30))}`,
          `co:addr:${a.id}`,
        ),
      ]);
      buttons.push([Markup.button.callback('+ Новый адрес', 'co:addr:new')]);
      buttons.push([Markup.button.callback('Отмена', 'co:cancel')]);

      await ctx.reply('Выберите адрес доставки:', Markup.inlineKeyboard(buttons));
    } catch (err) {
      logger.error('Checkout step 0 error', err);
      await ctx.reply('Произошла ошибка. Попробуйте позже.');
      return ctx.scene.leave();
    }
}

export async function step1_address(ctx: BotContext) {
    const state = getState(ctx);

    if (isExpired(state)) {
      await ctx.reply('Время оформления истекло. Начните заново.');
      return ctx.scene.leave();
    }

    const data = getCallbackData(ctx);

    // Cancel
    if (data === 'co:cancel') {
      await ctx.answerCbQuery();
      await ctx.reply('Оформление заказа отменено.');
      return ctx.scene.leave();
    }

    // New address via text
    if (data === 'co:addr:new') {
      await ctx.answerCbQuery();
      state.awaitingAddress = true;
      await ctx.reply(
        'Отправьте адрес текстом:\\n\\nНапример: *ул. Пушкина, д. 10, кв. 5*',
        { parse_mode: 'MarkdownV2' },
      );
      return;
    }

    // Existing address selection
    if (data?.startsWith('co:addr:')) {
      await ctx.answerCbQuery();

      const rawId = data.split(':')[2];
      const addrId = Number(rawId);
      if (!Number.isFinite(addrId) || addrId <= 0 || !Number.isInteger(addrId)) {
        await ctx.reply('Неверный адрес. Попробуйте снова.');
        return;
      }

      // Validate address exists and belongs to user
      const user = await usersRepo.findOrCreate(ctx.from!.id);
      const addr = await addressesRepo.getById(addrId);
      if (!addr) {
        await ctx.reply('Адрес не найден. Возможно, он был удалён. Выберите другой адрес.');
        return showAddressSelection(ctx, user.id);
      }
      if (addr.user_id !== user.id) {
        await ctx.reply('Этот адрес не принадлежит вам. Выберите свой адрес.');
        return showAddressSelection(ctx, user.id);
      }

      state.addressId = addr.id;
      return showDateSelection(ctx);
    }

    // Text input for new address
    if (state.awaitingAddress && isTextMessage(ctx)) {
      const text = ctx.message.text.trim();
      if (text.length < 5) {
        await ctx.reply('Адрес слишком короткий. Попробуйте ещё раз.');
        return;
      }
      if (text.length > 500) {
        await ctx.reply('Адрес слишком длинный. Максимум 500 символов.');
        return;
      }

      const user = await usersRepo.findOrCreate(ctx.from!.id);
      const addr = await addressesRepo.create(user.id, 'Доставка', text);
      state.addressId = addr.id;
      state.awaitingAddress = false;
      await ctx.reply(`Адрес сохранён: ${escapeMarkdown(text)}`, { parse_mode: 'MarkdownV2' });
      return showDateSelection(ctx);
    }

    // Location — ONLY when awaitingAddress
    if (state.awaitingAddress && isLocationMessage(ctx)) {
      const loc = ctx.message.location;

      if (loc.latitude < -90 || loc.latitude > 90 || loc.longitude < -180 || loc.longitude > 180) {
        await ctx.reply('Невалидные координаты. Попробуйте снова.');
        return;
      }

      const user = await usersRepo.findOrCreate(ctx.from!.id);
      const addr = await addressesRepo.create(
        user.id, 'Геолокация', `${loc.latitude}, ${loc.longitude}`,
        { latitude: loc.latitude, longitude: loc.longitude },
      );
      state.addressId = addr.id;
      state.awaitingAddress = false;
      await ctx.reply('Адрес по геолокации сохранён!');
      return showDateSelection(ctx);
    }

    // Location when NOT awaitingAddress — reject
    if (isLocationMessage(ctx)) {
      await ctx.reply('Геолокация принимается только при добавлении нового адреса.');
      return;
    }
}

export async function step2_date(ctx: BotContext) {
    const state = getState(ctx);

    if (isExpired(state)) {
      await ctx.reply('Время оформления истекло. Начните заново.');
      return ctx.scene.leave();
    }

    const data = getCallbackData(ctx);

    if (data === 'co:cancel') {
      await ctx.answerCbQuery();
      await ctx.reply('Оформление заказа отменено.');
      return ctx.scene.leave();
    }

    if (data?.startsWith('co:date:')) {
      await ctx.answerCbQuery();

      const rawDate = data.split(':').slice(2).join(':');
      if (!isValidDate(rawDate)) {
        await ctx.reply('Неверная дата. Выберите из предложенных.');
        return;
      }

      const parsed = deliveryDateSchema.safeParse(rawDate);
      if (!parsed.success) {
        await ctx.reply('Неверный формат даты. Выберите из предложенных.');
        return;
      }

      state.deliveryDate = parsed.data;
      return showTimeSelection(ctx);
    }
}

export async function step3_time(ctx: BotContext) {
    const state = getState(ctx);

    if (isExpired(state)) {
      await ctx.reply('Время оформления истекло. Начните заново.');
      return ctx.scene.leave();
    }

    const data = getCallbackData(ctx);

    if (data === 'co:cancel') {
      await ctx.answerCbQuery();
      await ctx.reply('Оформление заказа отменено.');
      return ctx.scene.leave();
    }

    if (data?.startsWith('co:time:')) {
      await ctx.answerCbQuery();

      const rawTime = decodeURIComponent(data.split(':').slice(2).join(':'));
      if (!isValidTime(rawTime)) {
        await ctx.reply('Неверное время. Выберите из предложенных.');
        return;
      }

      const parsed = deliveryTimeSchema.safeParse(rawTime);
      if (!parsed.success) {
        await ctx.reply('Неверное время доставки.');
        return;
      }

      state.deliveryTime = parsed.data;
      return showConfirmation(ctx);
    }
}

export async function step4_confirm(ctx: BotContext) {
    const state = getState(ctx);

    if (isExpired(state)) {
      await ctx.reply('Время оформления истекло. Начните заново.');
      return ctx.scene.leave();
    }

    const data = getCallbackData(ctx);

    if (data === 'co:cancel' || data === 'co:confirm:no') {
      await ctx.answerCbQuery();
      await ctx.reply('Оформление заказа отменено.');
      return ctx.scene.leave();
    }

    if (data === 'co:confirm:yes') {
      // Guard: already created
      if (state.orderCreated) {
        await ctx.answerCbQuery('Заказ уже создан');
        return;
      }
      // Guard: already processing
      if (state.confirming) {
        await ctx.answerCbQuery('Обработка...');
        return;
      }

      state.confirming = true;
      await ctx.answerCbQuery();
      return createOrder(ctx);
    }
}

// --- Scene ---

export const checkoutScene = new Scenes.WizardScene<BotContext>(
  'checkout',
  step0_cartSummary,
  step1_address,
  step2_date,
  step3_time,
  step4_confirm,
);

// --- UI Helpers ---

async function showAddressSelection(ctx: BotContext, userId: number) {
  const addresses = await addressesRepo.getAll(userId);
  const buttons: ReturnType<typeof Markup.button.callback>[][] = addresses.map((a) => [
    Markup.button.callback(
      `${a.is_default ? '\\u2b50 ' : ''}${escapeMarkdown(a.label)} — ${escapeMarkdown(a.address_text.slice(0, 30))}`,
      `co:addr:${a.id}`,
    ),
  ]);
  buttons.push([Markup.button.callback('+ Новый адрес', 'co:addr:new')]);
  buttons.push([Markup.button.callback('Отмена', 'co:cancel')]);
  await ctx.reply('Выберите адрес доставки:', Markup.inlineKeyboard(buttons));
}

async function showDateSelection(ctx: BotContext) {
  const buttons = getDateOptions().map((d) => [
    Markup.button.callback(d.label, `co:date:${d.value}`),
  ]);
  buttons.push([Markup.button.callback('Отмена', 'co:cancel')]);
  await ctx.reply('Выберите дату доставки:', Markup.inlineKeyboard(buttons));
}

async function showTimeSelection(ctx: BotContext) {
  const buttons = getTimeOptions().map((t) => [
    Markup.button.callback(t.label, `co:time:${encodeURIComponent(t.value)}`),
  ]);
  buttons.push([Markup.button.callback('Отмена', 'co:cancel')]);
  await ctx.reply('Выберите время доставки:', Markup.inlineKeyboard(buttons));
}

async function showConfirmation(ctx: BotContext) {
  const state = getState(ctx);

  // Re-read address to detect deletion
  let addressText = 'Не указан';
  if (state.addressId) {
    const addr = await addressesRepo.getById(state.addressId);
    if (!addr) {
      await ctx.reply('Выбранный адрес был удалён. Выберите другой.');
      const user = ctx.from ? await usersRepo.findOrCreate(ctx.from.id) : null;
      if (user) return showAddressSelection(ctx, user.id);
      return ctx.scene.leave();
    }
    addressText = addr.address_text;
  }

  // Re-read prices from DB
  let total = 0;
  const itemLines: string[] = [];
  for (const item of state.items) {
    const freshProduct = await import('../repositories/products.repo.js').then((m) =>
      m.productsRepo.getById(item.product_id),
    );
    const price = freshProduct ? Number(freshProduct.price) : Number(item.product.price);
    const sub = price * item.quantity;
    total += sub;
    itemLines.push(`  \\u2022 ${escapeMarkdown(freshProduct?.name ?? item.product.name)} x${item.quantity} — ${sub.toFixed(2)} \\u20bd`);
  }

  const lines: string[] = [
    '*Подтвердите заказ:*\\n',
    '*Товары:*',
    ...itemLines,
    '',
    `*Итого: ${total.toFixed(2)} \\u20bd*\\n`,
    `Адрес: ${escapeMarkdown(addressText)}`,
    `Дата: ${escapeMarkdown(state.deliveryDate ?? 'Не указана')}`,
    `Время: ${escapeMarkdown(state.deliveryTime ?? 'Не указано')}`,
  ];

  await ctx.reply(lines.join('\\n'), {
    parse_mode: 'MarkdownV2',
    ...Markup.inlineKeyboard([
      [Markup.button.callback('Подтвердить', 'co:confirm:yes')],
      [Markup.button.callback('Отмена', 'co:confirm:no')],
    ]),
  });

  state.confirming = false;
}

// --- Order Creation ---

export async function createOrder(ctx: BotContext) {
  const state = getState(ctx);

  if (!ctx.from) {
    await ctx.reply('Ошибка: не удалось определить пользователя.');
    return ctx.scene.leave();
  }

  try {
    const user = await usersRepo.findOrCreate(ctx.from.id);

    // Re-read cart from DB (fix #6)
    const cart = await cartsRepo.getOrCreate(user.id);
    const freshItems = await cartsRepo.getItems(cart.id);

    if (freshItems.length === 0) {
      await ctx.reply('Корзина пуста. Возможно, заказ уже был создан.');
      return ctx.scene.leave();
    }

    // Cross-check quantities (DB state may differ from wizard state)
    const items = freshItems.map((item) => ({
      productId: item.product_id,
      quantity: item.quantity,
    }));

    const order = await ordersRepo.createAtomic(
      user.id,
      state.addressId,
      items,
      {
        deliveryDate: state.deliveryDate,
        deliveryTime: state.deliveryTime,
        checkoutToken: state.checkoutToken,
      },
    );

    state.orderCreated = true;

    await ctx.reply(
      `*Заказ #${order.id} создан!*\\n\\n` +
        `Сумма: ${Number(order.total_price).toFixed(2)} \\u20bd\\n` +
        `Дата: ${escapeMarkdown(state.deliveryDate ?? '—')}\\n` +
        `Время: ${escapeMarkdown(state.deliveryTime ?? '—')}\\n\\n` +
        'Менеджер свяжется с вами для подтверждения.',
      { parse_mode: 'MarkdownV2' },
    );

    await notifyManagers(ctx, order.id, user);
    logger.info(`Order #${order.id} created by user ${user.telegram_id}`);
  } catch (err) {
    logger.error('Failed to create order', err);
    const msg = err instanceof Error ? err.message : 'Неизвестная ошибка';
    await ctx.reply(`Ошибка создания заказа: ${escapeMarkdown(msg)}`, { parse_mode: 'MarkdownV2' });
  }

  return ctx.scene.leave();
}

// --- Manager Notifications ---

async function notifyManagers(ctx: BotContext, orderId: number, user: User) {
  const order = await ordersRepo.getById(orderId);
  if (!order) return;

  // Use snapshot fields for address (preserved at order creation time)
  const addressText = order.delivery_address_text ?? 'Не указан';
  const addressLabel = order.delivery_address_label ?? '';
  const addressCoords =
    order.delivery_latitude != null && order.delivery_longitude != null
      ? `${order.delivery_latitude}, ${order.delivery_longitude}`
      : null;

  // Use snapshot fields for items (product_name/product_image_url preserved at order creation)
  const itemLines: string[] = [];
  for (const item of order.items) {
    const name = item.product_name ?? item.product?.name ?? 'Товар';
    itemLines.push(`  \\u2022 ${escapeMarkdown(name)} x${item.quantity} — ${(Number(item.price) * item.quantity).toFixed(2)} \\u20bd`);
  }

  const managers = await managersRepo.getOrderManagers();
  if (managers.length === 0) {
    logger.warn(`No managers to notify about order #${orderId}`);
    return;
  }

  // Use snapshot customer info where available, fall back to live user data
  const customerName = order.customer_name ?? user.first_name ?? '—';
  const customerUsername = order.customer_username ?? user.username;

  const msg =
    `*НОВЫЙ ЗАКАЗ #${order.id}*\\n` +
    `\\n*Клиент:*` +
    `\\n  Имя: ${escapeMarkdown(customerName)}` +
    `\\n  Username: ${customerUsername ? `@${escapeMarkdown(customerUsername)}` : '—'}` +
    `\\n  Telegram ID: ${user.telegram_id}` +
    `\\n\\n*Адрес:* ${escapeMarkdown(addressLabel ? `${addressLabel}: ` : '')}${escapeMarkdown(addressText)}` +
    (addressCoords
      ? `\\n  Координаты: ${addressCoords}`
      : '') +
    (order.customer_phone
      ? `\\n  Телефон: ${escapeMarkdown(order.customer_phone)}`
      : '') +
    `\\n\\n*Доставка:*` +
    `\\n  Дата: ${escapeMarkdown(order.delivery_date ?? 'Не указана')}` +
    `\\n  Время: ${escapeMarkdown(order.delivery_time ?? 'Не указано')}` +
    `\\n\\n*Состав заказа:*` +
    `\\n${itemLines.join('\\n')}` +
    `\\n\\n*Итого: ${Number(order.total_price).toFixed(2)} \\u20bd*`;

  for (const manager of managers) {
    try {
      await ctx.telegram.sendMessage(String(manager.telegram_id), msg, {
        parse_mode: 'MarkdownV2',
      });
    } catch {
      logger.error(`Failed to notify manager ${manager.telegram_id} about order #${orderId}`);
    }
  }
}
