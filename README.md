# Telegram Shop Bot

Telegram-бот интернет-магазина на TypeScript, Telegraf и Supabase.

## Возможности

- 🛍 Каталог товаров с категориями и изображениями
- 🔍 Поиск по названию, описанию и тегам
- 🛒 Корзина с изменением количества и удалением товаров
- ✅ Оформление заказа с выбором адреса, даты и времени доставки
- 📦 История заказов с отслеживанием статуса
- 📍 Управление адресами доставки (текст + геолокация)
- 💬 Связь с менеджером
- 🆕 Уведомление менеджеров о новых заказах (поддержка нескольких менеджеров)

## Стек

- **Runtime:** Node.js + TypeScript
- **Bot framework:** Telegraf 4
- **База данных:** Supabase (PostgreSQL)
- **Хранение файлов:** Supabase Storage
- **Валидация:** Zod

## Быстрый старт

### 1. Клонирование

```bash
git clone https://github.com/SkyDream-Web/telegram-shop-bot.git
cd telegram-shop-bot
npm install
```

### 2. Настройка окружения

```bash
cp .env.example .env
```

Заполните `.env`:

```
BOT_TOKEN=your_telegram_bot_token
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 3. Создание базы данных

1. Откройте Supabase Dashboard → SQL Editor
2. Выполните содержимое `database/schema.sql`
3. (Опционально) Включите расширение `pg_trgm` для полнотекстового поиска:
   ```sql
   create extension if not exists pg_trgm;
   ```

### 4. Добавление менеджеров

Вставьте telegram_id менеджеров в таблицу `managers`:

```sql
insert into managers (telegram_id, username, is_active)
values (123456789, 'manager_username', true);
```

Менеджеры будут получать уведомления о новых заказах.

### 5. Запуск

```bash
npm run dev
```

### 6. Сборка для продакшена

```bash
npm run build
npm start
```

## Структура проекта

```
src/
├── bot/
│   └── setup.ts              # Регистрация модулей и middleware
├── modules/
│   ├── customer.ts           # Главное меню, /start
│   ├── catalog.ts            # Категории, просмотр товаров
│   ├── cart.ts               # Корзина, изменение количества
│   ├── checkout.ts           # Сцена оформления заказа (WizardScene)
│   ├── order.ts              # История заказов
│   ├── delivery.ts           # Управление адресами
│   ├── search.ts             # Поиск товаров
│   └── support.ts            # Связь с менеджером
├── repositories/
│   ├── categories.repo.ts
│   ├── products.repo.ts
│   ├── tags.repo.ts
│   ├── users.repo.ts
│   ├── addresses.repo.ts
│   ├── carts.repo.ts
│   ├── orders.repo.ts
│   ├── managers.repo.ts
│   └── support.repo.ts
├── services/
│   └── supabase.ts           # Supabase client
├── validators/
│   └── index.ts              # Zod-схемы валидации
├── types/
│   └── index.ts              # TypeScript-типы
├── config/
│   └── env.ts                # Переменные окружения
└── index.ts                  # Точка входа
```

## Схема базы данных

- `categories` — категории товаров
- `products` — товары (с привязкой к категории)
- `tags` / `product_tags` — теги товаров
- `users` — пользователи бота
- `addresses` — адреса доставки (с координатами)
- `carts` / `cart_items` — корзины и их содержимое
- `orders` / `order_items` — заказы и состав
- `managers` — менеджеры (поддержка нескольких)
- `support_messages` — сообщения поддержки

## Статусы заказов

| Статус     | Описание             |
|------------|----------------------|
| `new`      | Новый                |
| `confirmed`| Подтверждён          |
| `preparing`| Готовится            |
| `delivering`| В доставке          |
| `completed` | Доставлен           |
| `cancelled` | Отменён             |

## Лицензия

ISC
