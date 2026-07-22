import { Telegraf, session } from 'telegraf';
import { env } from './config/env.js';

if (!env.botToken) {
  console.error('BOT_TOKEN is not set. Please add it to .env');
  process.exit(1);
}

const bot = new Telegraf(env.botToken);

bot.use(session());

bot.start((ctx) => {
  ctx.reply('Добро пожаловать в ресторанный бот!\n\nВыберите действие:', {
    reply_markup: {
      keyboard: [
        [{ text: '🛍 Каталог' }],
        [{ text: '🛒 Корзина' }],
        [{ text: '📦 Мои заказы' }],
        [{ text: '📍 Доставка' }],
        [{ text: '💬 Связаться с менеджером' }],
      ],
      resize_keyboard: true,
    },
  });
});

bot.hears('🛍 Каталог', (ctx) => {
  ctx.reply('Каталог пока в разработке. Скоро здесь появятся блюда и напитки.');
});

bot.hears('🛒 Корзина', (ctx) => {
  ctx.reply('Корзина пока пуста.');
});

bot.hears('📦 Мои заказы', (ctx) => {
  ctx.reply('История заказов пока недоступна.');
});

bot.hears('📍 Доставка', (ctx) => {
  ctx.reply('Выберите способ доставки:\n• Доставка\n• Самовывоз');
});

bot.hears('💬 Связаться с менеджером', (ctx) => {
  ctx.reply('Менеджер скоро ответит.');
});

bot.launch();
console.log('Bot started');
