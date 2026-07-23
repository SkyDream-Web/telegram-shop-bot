import { describe, it, expect, vi, beforeEach } from 'vitest';

// --- Module mocks (vi.mock is hoisted above all imports) ---

vi.mock('../repositories/users.repo.js', () => ({
  usersRepo: {
    findOrCreate: vi.fn(),
    updateFirstName: vi.fn().mockResolvedValue(undefined),
  },
}));

vi.mock('../repositories/carts.repo.js', () => ({
  cartsRepo: {
    getOrCreate: vi.fn().mockResolvedValue({ id: 1, user_id: 1, created_at: '2025-01-01' }),
    getItems: vi.fn().mockResolvedValue([]),
  },
}));

vi.mock('../utils/logger.js', () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn(), debug: vi.fn() },
}));

vi.mock('../services/supabase.js', () => ({
  getSupabase: vi.fn(),
}));

// --- Imports after mocks ---

import { customerModule } from './customer.js';
import { usersRepo } from '../repositories/users.repo.js';

const mockFindOrCreate = vi.mocked(usersRepo.findOrCreate);
const mockUpdateFirstName = vi.mocked(usersRepo.updateFirstName);

// --- Hoisted mock data ---

const mockNewUser = { id: 1, telegram_id: 99999, username: 'testuser', first_name: null, phone: null, created_at: '2025-01-01T00:00:00Z' };
const mockExistingUser = { id: 2, telegram_id: 88888, username: 'existing', first_name: 'Алексей', phone: null, created_at: '2025-01-01T00:00:00Z' };

// --- Helpers ---

function createMockCtx(overrides: {
  messageText?: string;
  userId?: number;
  firstName?: string;
  username?: string;
} = {}) {
  const session: Record<string, any> = {};
  return {
    from: {
      id: overrides.userId ?? 99999,
      username: overrides.username ?? 'testuser',
      first_name: overrides.firstName ?? 'Test',
    },
    reply: vi.fn().mockResolvedValue(undefined),
    message: overrides.messageText ? { text: overrides.messageText } : undefined,
    session,
  } as any;
}

function repliedWith(ctx: any, textFragment: string): boolean {
  return ctx.reply.mock.calls.some(([text]: [string]) => text.includes(textFragment));
}

function repliedWithKeyboard(ctx: any): boolean {
  return ctx.reply.mock.calls.some(([, options]: [string, any]) =>
    options?.reply_markup?.keyboard !== undefined,
  );
}

// --- Tests ---

describe('customerModule', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('New user onboarding: Telegram name choice', () => {
    it('shows welcome and name choice keyboard for new user (first_name=null)', async () => {
      mockFindOrCreate.mockResolvedValueOnce(mockNewUser);
      const bot = { start: vi.fn(), hears: vi.fn(), on: vi.fn() } as any;
      customerModule(bot);

      const startHandler = bot.start.mock.calls[0][0];
      const ctx = createMockCtx();
      await startHandler(ctx);

      expect(repliedWith(ctx, 'Добро пожаловать')).toBe(true);
      expect(repliedWith(ctx, 'Как к вам обращаться?')).toBe(true);
      expect(repliedWithKeyboard(ctx)).toBe(true);
      expect(ctx.session.awaitingNameChoice).toBe(true);
    });

    it('saves Telegram first_name and shows confirmation when "Использовать имя Telegram" pressed', async () => {
      const bot = { start: vi.fn(), hears: vi.fn(), on: vi.fn() } as any;
      customerModule(bot);

      const hearsCalls = bot.hears.mock.calls;
      const telegramNameHandler = hearsCalls.find(
        ([pattern]: [any]) => pattern === 'Использовать имя Telegram',
      )?.[1];

      expect(telegramNameHandler).toBeDefined();

      const ctx = createMockCtx({ firstName: 'Мария' });
      ctx.session.awaitingNameChoice = true;
      await telegramNameHandler(ctx);

      expect(mockUpdateFirstName).toHaveBeenCalledWith(99999, 'Мария');
      expect(repliedWith(ctx, 'Отлично, буду обращаться к вам как: Мария')).toBe(true);
      expect(ctx.session.awaitingNameChoice).toBe(false);
      expect(repliedWith(ctx, 'Выберите действие')).toBe(true);
    });
  });

  describe('New user onboarding: custom name', () => {
    it('asks for name text when "Ввести другое имя" pressed', async () => {
      const bot = { start: vi.fn(), hears: vi.fn(), on: vi.fn() } as any;
      customerModule(bot);

      const hearsCalls = bot.hears.mock.calls;
      const customNameHandler = hearsCalls.find(
        ([pattern]: [any]) => pattern === 'Ввести другое имя',
      )?.[1];

      expect(customNameHandler).toBeDefined();

      const ctx = createMockCtx();
      ctx.session.awaitingNameChoice = true;
      await customNameHandler(ctx);

      expect(repliedWith(ctx, 'Введите имя')).toBe(true);
      expect(ctx.session.awaitingNameChoice).toBe(false);
      expect(ctx.session.awaitingCustomName).toBe(true);
    });

    it('saves custom name and shows confirmation', async () => {
      const bot = { start: vi.fn(), hears: vi.fn(), on: vi.fn() } as any;
      customerModule(bot);

      const onCalls = bot.on.mock.calls;
      const textHandler = onCalls.find(
        ([pattern]: [any]) => pattern === 'text',
      )?.[1];

      expect(textHandler).toBeDefined();

      const ctx = createMockCtx({ messageText: 'Ольга' });
      ctx.session.awaitingCustomName = true;
      await textHandler(ctx, vi.fn());

      expect(mockUpdateFirstName).toHaveBeenCalledWith(99999, 'Ольга');
      expect(repliedWith(ctx, 'Отлично, буду обращаться к вам как: Ольга')).toBe(true);
      expect(ctx.session.awaitingCustomName).toBe(false);
      expect(repliedWith(ctx, 'Выберите действие')).toBe(true);
    });
  });

  describe('Existing user with name', () => {
    it('skips onboarding and shows main menu directly', async () => {
      mockFindOrCreate.mockResolvedValueOnce(mockExistingUser);
      const bot = { start: vi.fn(), hears: vi.fn(), on: vi.fn() } as any;
      customerModule(bot);

      const startHandler = bot.start.mock.calls[0][0];
      const ctx = createMockCtx({ userId: 88888 });
      await startHandler(ctx);

      expect(repliedWith(ctx, 'Выберите действие')).toBe(true);
      expect(repliedWith(ctx, 'Добро пожаловать')).toBe(false);
      expect(ctx.session.awaitingNameChoice).toBe(false);
    });
  });

  describe('Validation: empty name', () => {
    it('rejects empty name with error message', async () => {
      const bot = { start: vi.fn(), hears: vi.fn(), on: vi.fn() } as any;
      customerModule(bot);

      const onCalls = bot.on.mock.calls;
      const textHandler = onCalls.find(
        ([pattern]: [any]) => pattern === 'text',
      )?.[1];

      const ctx = createMockCtx({ messageText: '   ' });
      ctx.session.awaitingCustomName = true;
      await textHandler(ctx, vi.fn());

      expect(repliedWith(ctx, 'Имя не может быть пустым')).toBe(true);
      expect(mockUpdateFirstName).not.toHaveBeenCalled();
      expect(ctx.session.awaitingCustomName).toBe(true);
    });
  });

  describe('Validation: name too long', () => {
    it('rejects name longer than 100 characters', async () => {
      const bot = { start: vi.fn(), hears: vi.fn(), on: vi.fn() } as any;
      customerModule(bot);

      const onCalls = bot.on.mock.calls;
      const textHandler = onCalls.find(
        ([pattern]: [any]) => pattern === 'text',
      )?.[1];

      const longName = 'А'.repeat(101);
      const ctx = createMockCtx({ messageText: longName });
      ctx.session.awaitingCustomName = true;
      await textHandler(ctx, vi.fn());

      expect(repliedWith(ctx, 'Имя слишком длинное')).toBe(true);
      expect(mockUpdateFirstName).not.toHaveBeenCalled();
      expect(ctx.session.awaitingCustomName).toBe(true);
    });
  });

  describe('Button handlers ignore non-onboarding users', () => {
    it('"Использовать имя Telegram" does nothing when not in onboarding', async () => {
      const bot = { start: vi.fn(), hears: vi.fn(), on: vi.fn() } as any;
      customerModule(bot);

      const hearsCalls = bot.hears.mock.calls;
      const telegramNameHandler = hearsCalls.find(
        ([pattern]: [any]) => pattern === 'Использовать имя Telegram',
      )?.[1];

      const ctx = createMockCtx();
      ctx.session.awaitingNameChoice = false;
      await telegramNameHandler(ctx);

      expect(mockUpdateFirstName).not.toHaveBeenCalled();
      expect(ctx.reply).not.toHaveBeenCalled();
    });

    it('"Ввести другое имя" does nothing when not in onboarding', async () => {
      const bot = { start: vi.fn(), hears: vi.fn(), on: vi.fn() } as any;
      customerModule(bot);

      const hearsCalls = bot.hears.mock.calls;
      const customNameHandler = hearsCalls.find(
        ([pattern]: [any]) => pattern === 'Ввести другое имя',
      )?.[1];

      const ctx = createMockCtx();
      ctx.session.awaitingNameChoice = false;
      await customNameHandler(ctx);

      expect(ctx.reply).not.toHaveBeenCalled();
    });

    it('custom name text handler calls next() when not awaitingCustomName', async () => {
      const bot = { start: vi.fn(), hears: vi.fn(), on: vi.fn() } as any;
      customerModule(bot);

      const onCalls = bot.on.mock.calls;
      const textHandler = onCalls.find(
        ([pattern]: [any]) => pattern === 'text',
      )?.[1];

      const ctx = createMockCtx({ messageText: 'Привет' });
      ctx.session.awaitingCustomName = false;
      const next = vi.fn();
      await textHandler(ctx, next);

      expect(next).toHaveBeenCalled();
      expect(mockUpdateFirstName).not.toHaveBeenCalled();
    });
  });
});
