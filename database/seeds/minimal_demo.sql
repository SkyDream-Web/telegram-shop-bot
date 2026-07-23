-- =============================================
-- Minimal Demo Seed Data for Telegram Shop Bot
-- Quick local testing with 3 categories, 15 products, 5 tags
-- =============================================

BEGIN;

-- Categories (3)
INSERT INTO categories (id, name, slug, image_url, sort_order) VALUES
(1, 'Овощи', 'ovoshchi', 'https://picsum.photos/seed/ovoshchi/400/300', 1),
(2, 'Фрукты', 'frukty', 'https://picsum.photos/seed/frukty/400/300', 2),
(3, 'Молочные продукты', 'molochnye-produkty', 'https://picsum.photos/seed/molochnye-produkty/400/300', 3);

-- Products (15: 5 per category)
INSERT INTO products (id, category_id, name, slug, description, price, image_url, stock, is_active) VALUES
-- Category 1: Овощи (IDs 1–5)
(1, 1, 'Помидоры черри', 'pomidory-cherry', 'Свежие помидоры черри, выращенные в теплице. Идеальны для салатов.', 189.90, 'https://picsum.photos/seed/pomidory-cherry/400/300', 150, true),
(2, 1, 'Огурцы свежие', 'ogurtsy-svezhie', 'Хрустящие свежие огурцы для салатов и консервации.', 129.90, 'https://picsum.photos/seed/ogurtsy-svezhie/400/300', 200, true),
(3, 1, 'Морковь мытая', 'morkov-myataya', 'Морковь высшего сорта, тщательно вымытая.', 69.90, 'https://picsum.photos/seed/morkov-myataya/400/300', 300, true),
(4, 1, 'Капуста белокочанная', 'kapusta-belokochannaya', 'Свежая капуста крупного размера для щей и квашения.', 39.90, 'https://picsum.photos/seed/kapusta-belokochannaya/400/300', 180, true),
(5, 1, 'Картофель молодой', 'kartofel-molodoy', 'Молодой картофель с тонкой кожурой.', 79.90, 'https://picsum.photos/seed/kartofel-molodoy/400/300', 350, true),

-- Category 2: Фрукты (IDs 6–10)
(6, 2, 'Яблоки Голден', 'yabloki-golden', 'Яблоки сорта Голден Делишес с медовым вкусом.', 119.90, 'https://picsum.photos/seed/yabloki-golden/400/300', 220, true),
(7, 2, 'Бананы', 'banany', 'Спелые бананы тропического происхождения.', 89.90, 'https://picsum.photos/seed/banany/400/300', 300, true),
(8, 2, 'Апельсины', 'apelsiny', 'Сочные апельсины, богаты витамином С.', 149.90, 'https://picsum.photos/seed/apelsiny/400/300', 250, true),
(9, 2, 'Бананы', 'banany-ekvador', 'Бананы из Эквадора, спелые и сладкие.', 99.90, 'https://picsum.photos/seed/banany-ekvador/400/300', 280, true),
(10, 2, 'Груши', 'grushi', 'Ароматные груши с нежной мякотью.', 159.90, 'https://picsum.photos/seed/grushi/400/300', 170, true),

-- Category 3: Молочные продукты (IDs 11–15)
(11, 3, 'Молоко 3.2%', 'moloko-3-2', 'Натуральное молоко 3.2% жирности.', 89.90, 'https://picsum.photos/seed/moloko-3-2/400/300', 400, true),
(12, 3, 'Кефир 2.5%', 'kefir-2-5', 'Свежий кефир 2.5% жирности.', 79.90, 'https://picsum.photos/seed/kefir-2-5/400/300', 350, true),
(13, 3, 'Творог 5%', 'tvorog-5', 'Домашний творог 5% жирности.', 129.90, 'https://picsum.photos/seed/tvorog-5/400/300', 200, true),
(14, 3, 'Сметана 20%', 'smetana-20', 'Сметана 20% жирности для супов и салатов.', 99.90, 'https://picsum.photos/seed/smetana-20/400/300', 250, true),
(15, 3, 'Сыр Российский', 'syro-rossiyskiy', 'Сыр Российский классический.', 349.90, 'https://picsum.photos/seed/syro-rossiyskiy/400/300', 150, true);

-- Tags (5)
INSERT INTO tags (id, name, slug) VALUES
(1, 'organic', 'organic'),
(2, 'sale', 'sale'),
(3, 'premium', 'premium'),
(4, 'vegan', 'vegan'),
(5, 'fresh', 'fresh');

-- Product ↔ Tag (25 pairs: each product gets 1–3 tags)
INSERT INTO product_tags (product_id, tag_id) VALUES
-- Category 1: Овощи
(1, 1), (1, 5),   -- Помидоры: organic, fresh
(2, 4), (2, 5),   -- Огурцы: vegan, fresh
(3, 1), (3, 4),   -- Морковь: organic, vegan
(4, 4), (4, 5),   -- Капуста: vegan, fresh
(5, 5),           -- Картофель: fresh
-- Category 2: Фрукты
(6, 1), (6, 5),   -- Яблоки Голден: organic, fresh
(7, 5),           -- Бананы: fresh
(8, 2), (8, 5),   -- Апельсины: sale, fresh
(9, 5),           -- Бананы эквадор: fresh
(10, 5),          -- Груши: fresh
-- Category 3: Молочные
(11, 5),          -- Молоко: fresh
(12, 2), (12, 5), -- Кефир: sale, fresh
(13, 3),          -- Творог: premium
(14, 2), (14, 5), -- Сметана: sale, fresh
(15, 3), (15, 5); -- Сыр: premium, fresh

-- Manager
INSERT INTO managers (id, telegram_id, username, role, is_active) VALUES
(1, 7086096812, 'Ansty_Max', 'admin', true);

COMMIT;

-- IMPORTANT:
-- Replace telegram_id=7086096812
-- with the real Telegram numeric ID of @Ansty_Max
