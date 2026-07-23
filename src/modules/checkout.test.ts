import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { CheckoutState } from './checkout.js';

// --- Hoisted mock data ---

const {
  mockUser,
  mockProduct1,
  mockProduct2,
  mockAddress1,
  mockAddress2,
  mockCart,
  mockCartItems,
  mockOrder,
  mockOrderWithItems,
  mockReplies,
} = vi.hoisted(() => {
  const mockUser = { id: 1, telegram_id: 99999, username: 'testuser', first_name: 'Test', phone: null, created_at: '2025-01-01T00:00:00Z' };
  const mockProduct1 = { id: 10, category_id: 1, name: 'Пицца Маргарита', slug: 'pizza-margherita', description: 'Классическая пицца', price: 590, image_url: null, stock: 10, is_active: true, created_at: '2025-01-01T00:00:00Z' };
  const mockProduct2 = { id: 11, category_id: 1, name: 'Паста Карбонара', slug: 'pasta-carbonara', description: null, price: 450, image_url: null, stock: 2, is_active: true, created_at: '2025-01-01T00:00:00Z' };
  const mockAddress1 = { id: 100, user_id: 1, label: 'Дом', address_text: 'ул. Пушкина, д. 10, кв. 5', latitude: null, longitude: null, is_default: true, created_at: '2025-01-01T00:00:00Z' };
  const mockAddress2 = { id: 101, user_id: 999, label: 'Чужой', address_text: 'ул. Чужая, д. 99', latitude: null, longitude: null, is_default: false, created_at: '2025-01-01T00:00:00Z' };
  const mockCart = { id: 50, user_id: 1, created_at: '2025-01-01T00:00:00Z' };
  const mockCartItems = [
    { id: 200, cart_id: 50, product_id: 10, quantity: 2, created_at: '2025-01-01T00:00:00Z', product: mockProduct1 },
    { id: 201, cart_id: 50, product_id: 11, quantity: 1, created_at: '2025-01-01T00:00:00Z', product: mockProduct2 },
  ];
  const mockOrder = { id: 700, user_id: 1, address_id: 100, status: 'new' as const, delivery_date: '2025-07-25', delivery_time: '12:00 — 15:00', total_price: 1630, notes: null, created_at: '2025-01-01T00:00:00Z' };
  const mockOrderWithItems = {
    ...mockOrder,
    items: [
      { id: 300, order_id: 700, product_id: 10, quantity: 2, price: 590, product: mockProduct1 },
      { id: 301, order_id: 700, product_id: 11, quantity: 1, price: 450, product: mockProduct2 },
    ],
    user: mockUser,
    address: mockAddress1,
  };
  return { mockUser, mockProduct1, mockProduct2, mockAddress1, mockAddress2, mockCart, mockCartItems, mockOrder, mockOrderWithItems, mockReplies: [] as { text: string; options?: any }[] };
});

// --- Module mocks ---

vi.mock('../repositories/users.repo.js', () => ({
  usersRepo: {
    findOrCreate: vi.fn().mockResolvedValue(mockUser),
    getByTelegramId: vi.fn().mockResolvedValue(mockUser),
  },
}));

vi.mock('../repositories/carts.repo.js', () => ({
  cartsRepo: {
    getOrCreate: vi.fn().mockResolvedValue(mockCart),
    getItems: vi.fn().mockImplementation(() => Promise.resolve([...mockCartItems])),
    clearCart: vi.fn().mockResolvedValue(undefined),
  },
}));

vi.mock('../repositories/addresses.repo.js', () => ({
  addressesRepo: {
    getAll: vi.fn().mockResolvedValue([mockAddress1]),
    getById: vi.fn().mockImplementation((id: number) => {
      if (id === 100) return Promise.resolve(mockAddress1);
      if (id === 101) return Promise.resolve(mockAddress2);
      return Promise.resolve(null);
    }),
    create: vi.fn().mockResolvedValue({ ...mockAddress1, id: 102, label: 'Доставка' }),
  },
}));

vi.mock('../repositories/orders.repo.js', () => ({
  ordersRepo: {
    createAtomic: vi.fn().mockResolvedValue(mockOrder),
    getById: vi.fn().mockResolvedValue(mockOrderWithItems),
  },
}));

vi.mock('../repositories/managers.repo.js', () => ({
  managersRepo: {
    getOrderManagers: vi.fn().mockResolvedValue([
      { id: 1, telegram_id: 11111, username: 'admin1', role: 'admin', is_active: true, created_at: '2025-01-01' },
    ]),
  },
}));

vi.mock('../repositories/products.repo.js', () => ({
  productsRepo: {
    getById: vi.fn().mockImplementation((id: number) => {
      if (id === 10) return Promise.resolve(mockProduct1);
      if (id === 11) return Promise.resolve(mockProduct2);
      return Promise.resolve(null);
    }),
  },
}));

vi.mock('../utils/logger.js', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

// --- Imports after mocks ---

import {
  step0_cartSummary,
  step1_address,
  step2_date,
  step3_time,
  step4_confirm,
  createOrder,
} from './checkout.js';
import { cartsRepo } from '../repositories/carts.repo.js';
import { addressesRepo } from '../repositories/addresses.repo.js';
import { ordersRepo } from '../repositories/orders.repo.js';
import { productsRepo } from '../repositories/products.repo.js';

// --- Helpers ---

function createMockCtx(overrides: Partial<{
  callbackQueryData: string;
  messageText: string;
  messageLocation: { latitude: number; longitude: number };
  userId: number;
}> = {}) {
  return {
    from: { id: overrides.userId ?? 99999, username: 'testuser', first_name: 'Test' },
    wizard: { state: {} as CheckoutState, leave: vi.fn().mockResolvedValue(undefined) },
    scene: { leave: vi.fn().mockResolvedValue(undefined) },
    reply: vi.fn().mockImplementation((text: string, options?: any) => { mockReplies.push({ text, options }); return Promise.resolve(); }),
    answerCbQuery: vi.fn().mockResolvedValue(undefined),
    callbackQuery: overrides.callbackQueryData ? { data: overrides.callbackQueryData, id: 'cb_123' } : undefined,
    message: overrides.messageText ? { text: overrides.messageText } : overrides.messageLocation ? { location: overrides.messageLocation } : undefined,
    telegram: { sendMessage: vi.fn().mockResolvedValue(undefined) },
  } as any;
}

function setState(ctx: any, state: Partial<CheckoutState>): void {
  ctx.wizard.state = {
    items: mockCartItems,
    addressId: null,
    deliveryDate: null,
    deliveryTime: null,
    awaitingAddress: false,
    confirming: false,
    orderCreated: false,
    checkoutToken: 'test-token-123',
    startedAt: Date.now(),
    ...state,
  };
}

function repliedWith(ctx: any, textFragment: string): boolean {
  return ctx.reply.mock.calls.some(([text]: [string]) => text.includes(textFragment));
}

// --- Tests ---

describe('checkoutScene', () => {
  beforeEach(() => {
    mockReplies.length = 0;
    vi.clearAllMocks();
  });

  describe('step0: Cart summary', () => {
    it('shows empty cart message and leaves scene', async () => {
      vi.mocked(cartsRepo.getItems).mockResolvedValueOnce([]);
      const ctx = createMockCtx();
      await step0_cartSummary(ctx);
      expect(ctx.scene.leave).toHaveBeenCalled();
      expect(repliedWith(ctx, 'Корзина пуста')).toBe(true);
    });

    it('shows cart items with MarkdownV2', async () => {
      const ctx = createMockCtx();
      await step0_cartSummary(ctx);
      expect(ctx.reply).toHaveBeenCalledWith(
        expect.stringContaining('Пицца Маргарита'),
        expect.objectContaining({ parse_mode: 'MarkdownV2' }),
      );
    });
  });

  describe('Double-click protection', () => {
    it('rejects second confirmation (confirming=true)', async () => {
      const ctx = createMockCtx({ callbackQueryData: 'co:confirm:yes' });
      setState(ctx, { confirming: true, addressId: 100, deliveryDate: '2025-07-25', deliveryTime: '12:00 — 15:00' });
      await step4_confirm(ctx);
      expect(ctx.answerCbQuery).toHaveBeenCalledWith('Обработка...');
      expect(ctx.scene.leave).not.toHaveBeenCalled();
    });

    it('rejects click after order already created', async () => {
      const ctx = createMockCtx({ callbackQueryData: 'co:confirm:yes' });
      setState(ctx, { orderCreated: true, addressId: 100, deliveryDate: '2025-07-25', deliveryTime: '12:00 — 15:00' });
      await step4_confirm(ctx);
      expect(ctx.answerCbQuery).toHaveBeenCalledWith('Заказ уже создан');
      expect(ctx.scene.leave).not.toHaveBeenCalled();
    });
  });

  describe('Invalid callback data', () => {
    it('rejects unknown date value', async () => {
      const ctx = createMockCtx({ callbackQueryData: 'co:date:INVALID_DATE' });
      setState(ctx, { addressId: 100 });
      await step2_date(ctx);
      expect(repliedWith(ctx, 'Неверная дата')).toBe(true);
    });

    it('rejects unknown time value', async () => {
      const ctx = createMockCtx({ callbackQueryData: 'co:time:INVALID_TIME' });
      setState(ctx, { addressId: 100, deliveryDate: '2025-07-25' });
      await step3_time(ctx);
      expect(repliedWith(ctx, 'Неверное время')).toBe(true);
    });

    it('ignores non-callback messages in callback steps', async () => {
      const ctx = createMockCtx({ messageText: 'random text' });
      setState(ctx, { addressId: 100 });
      await step2_date(ctx);
      expect(ctx.answerCbQuery).not.toHaveBeenCalled();
      expect(ctx.scene.leave).not.toHaveBeenCalled();
    });
  });

  describe('Address ownership + existence', () => {
    it('rejects address belonging to another user', async () => {
      const ctx = createMockCtx({ callbackQueryData: 'co:addr:101' });
      setState(ctx, {});
      await step1_address(ctx);
      expect(repliedWith(ctx, 'не принадлежит вам')).toBe(true);
    });

    it('rejects non-existent address', async () => {
      vi.mocked(addressesRepo.getById).mockResolvedValueOnce(null);
      const ctx = createMockCtx({ callbackQueryData: 'co:addr:99999' });
      setState(ctx, {});
      await step1_address(ctx);
      expect(repliedWith(ctx, 'Адрес не найден')).toBe(true);
    });

    it('rejects non-numeric address ID', async () => {
      const ctx = createMockCtx({ callbackQueryData: 'co:addr:abc' });
      setState(ctx, {});
      await step1_address(ctx);
      expect(repliedWith(ctx, 'Неверный адрес')).toBe(true);
    });

    it('rejects negative address ID', async () => {
      const ctx = createMockCtx({ callbackQueryData: 'co:addr:-5' });
      setState(ctx, {});
      await step1_address(ctx);
      expect(repliedWith(ctx, 'Неверный адрес')).toBe(true);
    });

    it('rejects zero address ID', async () => {
      const ctx = createMockCtx({ callbackQueryData: 'co:addr:0' });
      setState(ctx, {});
      await step1_address(ctx);
      expect(repliedWith(ctx, 'Неверный адрес')).toBe(true);
    });
  });

  describe('Cart re-read before order creation', () => {
    it('detects empty cart and skips order creation', async () => {
      vi.mocked(cartsRepo.getItems).mockResolvedValueOnce([]);
      const ctx = createMockCtx({ callbackQueryData: 'co:confirm:yes' });
      setState(ctx, { items: mockCartItems, addressId: 100, deliveryDate: '2025-07-25', deliveryTime: '12:00 — 15:00', confirming: true });
      await createOrder(ctx);
      expect(repliedWith(ctx, 'Корзина пуста')).toBe(true);
      expect(ordersRepo.createAtomic).not.toHaveBeenCalled();
    });
  });

  describe('Geolocation gating', () => {
    it('accepts location when awaitingAddress=true', async () => {
      const ctx = createMockCtx({ messageLocation: { latitude: 55.75, longitude: 37.62 } });
      setState(ctx, { awaitingAddress: true });
      await step1_address(ctx);
      expect(repliedWith(ctx, 'Адрес по геолокации')).toBe(true);
    });

    it('rejects location when awaitingAddress=false', async () => {
      const ctx = createMockCtx({ messageLocation: { latitude: 55.75, longitude: 37.62 } });
      setState(ctx, { awaitingAddress: false });
      await step1_address(ctx);
      expect(repliedWith(ctx, 'Геолокация принимается только')).toBe(true);
    });

    it('rejects invalid coordinates', async () => {
      const ctx = createMockCtx({ messageLocation: { latitude: 999, longitude: 999 } });
      setState(ctx, { awaitingAddress: true });
      await step1_address(ctx);
      expect(repliedWith(ctx, 'Невалидные координаты')).toBe(true);
    });
  });

  describe('Cancel flow', () => {
    it('cancels from address step', async () => {
      const ctx = createMockCtx({ callbackQueryData: 'co:cancel' });
      setState(ctx, {});
      await step1_address(ctx);
      expect(ctx.scene.leave).toHaveBeenCalled();
    });

    it('cancels from date step', async () => {
      const ctx = createMockCtx({ callbackQueryData: 'co:cancel' });
      setState(ctx, { addressId: 100 });
      await step2_date(ctx);
      expect(ctx.scene.leave).toHaveBeenCalled();
    });

    it('cancels from confirmation via co:confirm:no', async () => {
      const ctx = createMockCtx({ callbackQueryData: 'co:confirm:no' });
      setState(ctx, { addressId: 100, deliveryDate: '2025-07-25', deliveryTime: '12:00 — 15:00' });
      await step4_confirm(ctx);
      expect(ctx.scene.leave).toHaveBeenCalled();
    });
  });

  describe('TTL expiry', () => {
    it('leaves scene when TTL expired in date step', async () => {
      const ctx = createMockCtx({ callbackQueryData: 'co:date:2025-07-25' });
      setState(ctx, { addressId: 100, startedAt: Date.now() - 20 * 60 * 1000 });
      await step2_date(ctx);
      expect(repliedWith(ctx, 'Время оформления истекло')).toBe(true);
      expect(ctx.scene.leave).toHaveBeenCalled();
    });

    it('leaves scene when TTL expired in time step', async () => {
      const ctx = createMockCtx({ callbackQueryData: 'co:time:12%3A00%20%E2%80%94%2015%3A00' });
      setState(ctx, { addressId: 100, deliveryDate: '2025-07-25', startedAt: Date.now() - 20 * 60 * 1000 });
      await step3_time(ctx);
      expect(ctx.scene.leave).toHaveBeenCalled();
    });

    it('leaves scene when TTL expired in confirmation step', async () => {
      const ctx = createMockCtx({ callbackQueryData: 'co:confirm:yes' });
      setState(ctx, { addressId: 100, deliveryDate: '2025-07-25', deliveryTime: '12:00 — 15:00', startedAt: Date.now() - 20 * 60 * 1000 });
      await step4_confirm(ctx);
      expect(ctx.scene.leave).toHaveBeenCalled();
    });
  });

  describe('Duplicate callback from Telegram', () => {
    it('handles duplicate co:confirm:yes safely (first creates order, second sees orderCreated)', async () => {
      const ctx = createMockCtx({ callbackQueryData: 'co:confirm:yes' });
      setState(ctx, { addressId: 100, deliveryDate: '2025-07-25', deliveryTime: '12:00 — 15:00' });
      await step4_confirm(ctx);

      // After createOrder runs, orderCreated=true in the state
      // Simulate second callback with same shared state
      const ctx2 = createMockCtx({ callbackQueryData: 'co:confirm:yes' });
      ctx2.wizard.state = ctx.wizard.state;
      await step4_confirm(ctx2);
      expect(ctx2.answerCbQuery).toHaveBeenCalledWith('Заказ уже создан');
    });

    it('handles duplicate co:date callback safely (idempotent)', async () => {
      const ctx = createMockCtx({ callbackQueryData: 'co:date:2025-07-25' });
      setState(ctx, { addressId: 100 });
      await step2_date(ctx);
      await step2_date(ctx);
      expect(ctx.answerCbQuery).toHaveBeenCalledTimes(2);
    });
  });

  describe('Markdown escaping', () => {
    it('escapes special characters in product names', async () => {
      vi.mocked(cartsRepo.getItems).mockResolvedValueOnce([
        { ...mockCartItems[0], product: { ...mockProduct1, name: 'Пицца _special_*[test]' } },
      ]);
      const ctx = createMockCtx();
      await step0_cartSummary(ctx);
      const replyCall = mockReplies[0];
      expect(replyCall.options?.parse_mode).toBe('MarkdownV2');
      expect(replyCall.text).toContain('\\_special\\_\\*\\[test\\]');
    });

    it('escapes special characters in address buttons', async () => {
      vi.mocked(addressesRepo.getAll).mockResolvedValueOnce([
        { ...mockAddress1, address_text: 'ул. _Ленина_, д. *10*' },
      ]);
      const ctx = createMockCtx();
      await step0_cartSummary(ctx);
      const kbReply = mockReplies.find((r) => {
        const rm = r.options?.reply_markup ?? r.options;
        return rm?.inline_keyboard;
      });
      expect(kbReply).toBeDefined();
      const rm = kbReply!.options?.reply_markup ?? kbReply!.options;
      const buttonTexts: string[] = rm.inline_keyboard.flat().map((b: any) => b.text);
      const joined = buttonTexts.join(' ');
      expect(joined).toContain('Ленина');
      expect(joined).toContain('\\_');
      expect(joined).toContain('\\*');
    });
  });

  describe('Insufficient stock (DB-level)', () => {
    it('shows error when RPC throws insufficient stock', async () => {
      vi.mocked(ordersRepo.createAtomic).mockRejectedValueOnce(
        new Error('Insufficient stock for "Пицца Маргарита": available 0, requested 2'),
      );
      const ctx = createMockCtx({ callbackQueryData: 'co:confirm:yes' });
      setState(ctx, {
        items: mockCartItems,
        addressId: 100,
        deliveryDate: '2025-07-25',
        deliveryTime: '12:00 — 12:00',
        confirming: true,
      });
      await createOrder(ctx);
      expect(repliedWith(ctx, 'Не удалось создать заказ')).toBe(true);
      expect(ctx.scene.leave).toHaveBeenCalled();
    });

    it('shows error when RPC throws product not found', async () => {
      vi.mocked(ordersRepo.createAtomic).mockRejectedValueOnce(
        new Error('Product 999 not found or inactive'),
      );
      const ctx = createMockCtx({ callbackQueryData: 'co:confirm:yes' });
      setState(ctx, {
        items: mockCartItems,
        addressId: 100,
        deliveryDate: '2025-07-25',
        deliveryTime: '12:00 — 12:00',
        confirming: true,
      });
      await createOrder(ctx);
      expect(repliedWith(ctx, 'Не удалось создать заказ')).toBe(true);
      expect(ctx.scene.leave).toHaveBeenCalled();
    });
  });

  describe('Deleted address before confirmation', () => {
    it('redirects to address selection when address deleted before confirmation screen', async () => {
      const timeValue = encodeURIComponent('12:00 — 15:00');
      vi.mocked(addressesRepo.getById).mockResolvedValueOnce(null);
      vi.mocked(addressesRepo.getAll).mockResolvedValueOnce([mockAddress1]);
      const ctx = createMockCtx({ callbackQueryData: `co:time:${timeValue}` });
      setState(ctx, {
        items: mockCartItems,
        addressId: 100,
        deliveryDate: '2025-07-25',
      });
      await step3_time(ctx);
      expect(repliedWith(ctx, 'адрес был удалён')).toBe(true);
    });

    it('allows confirmation when address still exists', async () => {
      const timeValue = encodeURIComponent('12:00 — 15:00');
      vi.mocked(addressesRepo.getById).mockResolvedValueOnce(mockAddress1);
      vi.mocked(productsRepo.getById).mockResolvedValue(mockProduct1);
      const ctx = createMockCtx({ callbackQueryData: `co:time:${timeValue}` });
      setState(ctx, {
        items: mockCartItems,
        addressId: 100,
        deliveryDate: '2025-07-25',
      });
      await step3_time(ctx);
      expect(repliedWith(ctx, 'Подтвердите заказ')).toBe(true);
    });
  });

  describe('Duplicate checkout_token idempotency', () => {
    it('returns existing order when same checkout_token is reused', async () => {
      const existingOrder = { ...mockOrder, id: 777 };
      vi.mocked(ordersRepo.createAtomic).mockResolvedValueOnce(existingOrder as any);
      const ctx1 = createMockCtx({ callbackQueryData: 'co:confirm:yes' });
      setState(ctx1, {
        items: mockCartItems,
        addressId: 100,
        deliveryDate: '2025-07-25',
        deliveryTime: '12:00 — 12:00',
        confirming: true,
        checkoutToken: 'same-token-uuid',
      });
      await createOrder(ctx1);
      expect(ordersRepo.createAtomic).toHaveBeenCalledWith(
        expect.any(Number),
        expect.any(Number),
        expect.any(Array),
        expect.objectContaining({ checkoutToken: 'same-token-uuid' }),
      );
      expect(ctx1.reply).toHaveBeenCalledWith(
        expect.stringContaining('777'),
        expect.objectContaining({ parse_mode: 'MarkdownV2' }),
      );
    });

    it('passes different tokens for different users', async () => {
      const ctx1 = createMockCtx({ callbackQueryData: 'co:confirm:yes', userId: 111 });
      setState(ctx1, {
        items: mockCartItems,
        addressId: 100,
        deliveryDate: '2025-07-25',
        deliveryTime: '12:00 — 12:00',
        confirming: true,
        checkoutToken: 'token-user-111',
      });
      await createOrder(ctx1);
      expect(ordersRepo.createAtomic).toHaveBeenCalledWith(
        expect.any(Number),
        expect.any(Number),
        expect.any(Array),
        expect.objectContaining({ checkoutToken: 'token-user-111' }),
      );
    });
  });

  describe('Concurrent checkout protection', () => {
    it('second user gets error when stock is exhausted', async () => {
      vi.mocked(ordersRepo.createAtomic)
        .mockResolvedValueOnce(mockOrder as any)
        .mockRejectedValueOnce(new Error('Insufficient stock for "Пицца Маргарита": available 0, requested 2'));

      const ctx1 = createMockCtx({ callbackQueryData: 'co:confirm:yes', userId: 111 });
      setState(ctx1, {
        items: mockCartItems,
        addressId: 100,
        deliveryDate: '2025-07-25',
        deliveryTime: '12:00 — 12:00',
        confirming: true,
        checkoutToken: 'token-user-111',
      });
      await createOrder(ctx1);
      expect(ctx1.reply).toHaveBeenCalledWith(
        expect.stringContaining('создан'),
        expect.objectContaining({ parse_mode: 'MarkdownV2' }),
      );

      const ctx2 = createMockCtx({ callbackQueryData: 'co:confirm:yes', userId: 222 });
      setState(ctx2, {
        items: mockCartItems,
        addressId: 100,
        deliveryDate: '2025-07-25',
        deliveryTime: '12:00 — 12:00',
        confirming: true,
        checkoutToken: 'token-user-222',
      });
      await createOrder(ctx2);
      expect(repliedWith(ctx2, 'Не удалось создать заказ')).toBe(true);
    });

    it('same user double-tap second click blocked by confirming guard', async () => {
      const ctx1 = createMockCtx({ callbackQueryData: 'co:confirm:yes' });
      setState(ctx1, {
        items: mockCartItems,
        addressId: 100,
        deliveryDate: '2025-07-25',
        deliveryTime: '12:00 — 12:00',
        confirming: true,
      });
      await step4_confirm(ctx1);
      expect(ctx1.answerCbQuery).toHaveBeenCalledWith('Обработка...');
      expect(ordersRepo.createAtomic).not.toHaveBeenCalled();
    });
  });

  describe('R1 regression: product_id key (not productId)', () => {
    it('sends product_id (snake_case) to createAtomic, not productId (camelCase)', async () => {
      const ctx = createMockCtx({ callbackQueryData: 'co:confirm:yes' });
      setState(ctx, {
        items: mockCartItems,
        addressId: 100,
        deliveryDate: '2025-07-25',
        deliveryTime: '12:00 — 12:00',
        confirming: true,
      });
      await createOrder(ctx);

      const callArgs = vi.mocked(ordersRepo.createAtomic).mock.calls[0];
      const itemsArray = callArgs[2] as Array<Record<string, unknown>>;

      expect(itemsArray.length).toBeGreaterThan(0);
      for (const item of itemsArray) {
        expect(item).toHaveProperty('product_id');
        expect(item).not.toHaveProperty('productId');
        expect(typeof item.product_id).toBe('number');
      }
    });
  });
});
