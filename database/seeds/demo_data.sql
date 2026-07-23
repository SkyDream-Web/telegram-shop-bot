-- =============================================
-- Demo Seed Data for Telegram Shop Bot
-- Generated seed for Supabase PostgreSQL
-- =============================================

BEGIN;

-- Categories
INSERT INTO categories (id, name, slug, image_url, sort_order) VALUES
(1, 'Овощи', 'ovoshchi', 'https://picsum.photos/seed/ovoshchi/400/300', 1),
(2, 'Фрукты', 'frukty', 'https://picsum.photos/seed/frukty/400/300', 2),
(3, 'Молочные продукты', 'molochnye-produkty', 'https://picsum.photos/seed/molochnye-produkty/400/300', 3),
(4, 'Мясо и птица', 'myaso-i-ptitsa', 'https://picsum.photos/seed/myaso-i-ptitsa/400/300', 4),
(5, 'Рыба и морепродукты', 'ryba-i-moreprodukty', 'https://picsum.photos/seed/ryba-i-moreprodukty/400/300', 5),
(6, 'Напитки', 'napitki', 'https://picsum.photos/seed/napitki/400/300', 6),
(7, 'Хлеб и выпечка', 'khleb-i-vypechka', 'https://picsum.photos/seed/khleb-i-vypechka/400/300', 7),
(8, 'Замороженные продукты', 'zamorozhennye-produkty', 'https://picsum.photos/seed/zamorozhennye-produkty/400/300', 8),
(9, 'Сладости', 'sladosti', 'https://picsum.photos/seed/sladosti/400/300', 9),
(10, 'Бакалея', 'bakaleya', 'https://picsum.photos/seed/bakaleya/400/300', 10);

-- Products
INSERT INTO products (id, category_id, name, slug, description, price, image_url, stock, is_active) VALUES
-- Category 1: Овощи (IDs 1–12)
(1, 1, 'Помидоры черри', 'pomidory-cherry', 'Свежие помидоры черри, выращенные в теплице. Идеальны для салатов и украшения блюд.', 189.90, 'https://picsum.photos/seed/pomidory-cherry/400/300', 150, true),
(2, 1, 'Огурцы свежие', 'ogurtsy-svezhie', 'Хрустящие свежие огурцы собственного урожая. Отличный выбор для салатов и консервации.', 129.90, 'https://picsum.photos/seed/ogurtsy-svezhie/400/300', 200, true),
(3, 1, 'Морковь мытая', 'morkov-myataya', 'Морковь высшего сорта, тщательно вымытая и подготовленная к употреблению.', 69.90, 'https://picsum.photos/seed/morkov-myataya/400/300', 300, true),
(4, 1, 'Свёкла столовая', 'svekla-stolovaya', 'Свёкла столовая с яркой мякотью. Подходит для супов, салатов и запекания.', 49.90, 'https://picsum.photos/seed/svekla-stolovaya/400/300', 250, true),
(5, 1, 'Капуста белокочанная', 'kapusta-belokochannaya', 'Свежая капуста белокочанная крупного размера. Идеальна для щей и квашения.', 39.90, 'https://picsum.photos/seed/kapusta-belokochannaya/400/300', 180, true),
(6, 1, 'Картофель молодой', 'kartofel-molodoy', 'Молодой картофель с тонкой кожурой. Отлично подходит для отваривания и жарки.', 79.90, 'https://picsum.photos/seed/kartofel-molodoy/400/300', 350, true),
(7, 1, 'Лук репчатый', 'luk-repchatyy', 'Лук репчатый золотистого цвета. Незаменимый ингредиент для многих блюд.', 39.90, 'https://picsum.photos/seed/luk-repchatyy/400/300', 400, true),
(8, 1, 'Чеснок', 'chesnok', 'Чеснок крупных зубков с насыщенным ароматом. Придаёт пикантный вкус любому блюду.', 199.90, 'https://picsum.photos/seed/chesnok/400/300', 120, true),
(9, 1, 'Перец болгарский', 'perec-bolgarskiy', 'Перец болгарский ярких цветов. Богат витаминами, подходит для салатов и фарширования.', 159.90, 'https://picsum.photos/seed/perec-bolgarskiy/400/300', 160, true),
(10, 1, 'Баклажаны', 'baklazhany', 'Баклажаны тёмного цвета с плотной мякотью. Идеальны для жарки и запекания.', 149.90, 'https://picsum.photos/seed/baklazhany/400/300', 140, true),
(11, 1, 'Кабачки', 'kabachki', 'Молодые кабачки нежного вкуса. Подходят для жарки, тушения и консервации.', 89.90, 'https://picsum.photos/seed/kabachki/400/300', 190, true),
(12, 1, 'Зелень (укроп, петрушка)', 'zelen-ukrop-petrushka', 'Свежая зелень укропа и петрушки. Незаменимая ароматная добавка к любым блюдам.', 59.90, 'https://picsum.photos/seed/zelen-ukrop-petrushka/400/300', 100, true),

-- Category 2: Фрукты (IDs 13–24)
(13, 2, 'Яблоки Голден', 'yabloki-golden', 'Яблоки сорта Голден Делишес с медовым вкусом. Сочные и сладкие плоды.', 119.90, 'https://picsum.photos/seed/yabloki-golden/400/300', 220, true),
(14, 2, 'Яблоки Granny Smith', 'yabloki-granny-smith', 'Яблоки Granny Smith с характерной кислинкой. Идеальны для выпечки и салатов.', 139.90, 'https://picsum.photos/seed/yabloki-granny-smith/400/300', 180, true),
(15, 2, 'Бананы', 'banany', 'Спелые бананы тропического происхождения. Источник калия и быстрой энергии.', 89.90, 'https://picsum.photos/seed/banany/400/300', 300, true),
(16, 2, 'Апельсины', 'apelsiny', 'Сочные апельсины с тонкой коркой. Богаты витамином С.', 149.90, 'https://picsum.photos/seed/apelsiny/400/300', 250, true),
(17, 2, 'Мандарины', 'mandariny', 'Сладкие мандарины с лёгкой кожурой. Любимый зимний фрукт всей семьи.', 179.90, 'https://picsum.photos/seed/mandariny/400/300', 200, true),
(18, 2, 'Груши', 'grushi', 'Ароматные груши с нежной мякотью. Сладкий десертный вкус.', 159.90, 'https://picsum.photos/seed/grushi/400/300', 170, true),
(19, 2, 'Виноград', 'vinograd', 'Виноград без косточек. Сладкие ягоды для перекуса и украшения блюд.', 249.90, 'https://picsum.photos/seed/vinograd/400/300', 130, true),
(20, 2, 'Киви', 'kivi', 'Киви с ярко-зелёной мякотью. Экзотический фрукт, богатый витамином С.', 199.90, 'https://picsum.photos/seed/kivi/400/300', 150, true),
(21, 2, 'Лимоны', 'limony', 'Свежие лимоны с тонкой кожурой. Идеальны для напитков и соусов.', 99.90, 'https://picsum.photos/seed/limony/400/300', 280, true),
(22, 2, 'Манго', 'mango', 'Спелое манго тропического происхождения. Нежная оранжевая мякоть с медовым вкусом.', 299.90, 'https://picsum.photos/seed/mango/400/300', 90, true),
(23, 2, 'Гранат', 'granat', 'Спелый гранат с сочными зёрнами. Богат антиоксидантами и витаминами.', 219.90, 'https://picsum.photos/seed/granat/400/300', 110, true),
(24, 2, 'Авокадо', 'avokado', 'Авокадо с нежной сливочной мякотью. Отличный выбор для салатов и тостов.', 189.90, 'https://picsum.photos/seed/avokado/400/300', 140, true),

-- Category 3: Молочные продукты (IDs 25–36)
(25, 3, 'Молоко 3.2%', 'moloko-3.2', 'Натуральное молоко жирностью 3.2%. Нежный вкус для всей семьи.', 89.90, 'https://picsum.photos/seed/moloko-3.2/400/300', 180, true),
(26, 3, 'Кефир 2.5%', 'kefir-2.5', 'Кефир жирностью 2.5%. Полезный напиток для здорового пищеварения.', 79.90, 'https://picsum.photos/seed/kefir-2.5/400/300', 160, true),
(27, 3, 'Творог 5%', 'tvorog-5', 'Творог жирностью 5% с нежной текстурой. Отличный завтрак с фруктами.', 129.90, 'https://picsum.photos/seed/tvorog-5/400/300', 120, true),
(28, 3, 'Сметана 20%', 'smetana-20', 'Густая сметана жирностью 20%. Незаменимая добавка к первым блюдам.', 99.90, 'https://picsum.photos/seed/smetana-20/400/300', 140, true),
(29, 3, 'Йогурт натуральный', 'yogurt-naturalnyy', 'Натуральный йогурт без добавок. Кремовая текстура и мягкий вкус.', 69.90, 'https://picsum.photos/seed/yogurt-naturalnyy/400/300', 200, true),
(30, 3, 'Сыр Российский', 'syr-rossiyskiy', 'Сыр Российский с выраженным сливочным вкусом. Классический выбор для бутербродов.', 349.90, 'https://picsum.photos/seed/syr-rossiyskiy/400/300', 80, true),
(31, 3, 'Сыр Бри', 'syr-bri', 'Сыр Бри с нежной сливочной текстурой и мягкой корочкой. Деликатес для гурманов.', 499.90, 'https://picsum.photos/seed/syr-bri/400/300', 60, true),
(32, 3, 'Масло сливочное 82.5%', 'maslo-slivochnoe', 'Масло сливочное традиционного вкуса жирностью 82.5%. Для выпечки и намазывания.', 199.90, 'https://picsum.photos/seed/maslo-slivochnoe/400/300', 100, true),
(33, 3, 'Кефир 1%', 'kefir-1', 'Кефир обезжиренный жирностью 1%. Лёгкий напиток для диетического питания.', 69.90, 'https://picsum.photos/seed/kefir-1/400/300', 150, true),
(34, 3, 'Ряженка', 'ryazhenka', 'Ряженка с привкусом топлёного молока. Традиционный кисломолочный напиток.', 89.90, 'https://picsum.photos/seed/ryazhenka/400/300', 130, true),
(35, 3, 'Питьевой Йогурт', 'pitevoy-yogurt', 'Питьевой йогурт с фруктовым вкусом. Удобная упаковка для перекуса.', 79.90, 'https://picsum.photos/seed/pitevoy-yogurt/400/300', 170, true),
(36, 3, 'Сливки 20%', 'slivki-20', 'Сливки жирностью 20%. Для добавления в кофе, соусы и десерты.', 119.90, 'https://picsum.photos/seed/slivki-20/400/300', 110, true),

-- Category 4: Мясо и птица (IDs 37–48)
(37, 4, 'Куриная грудка', 'kurinaya-grudka', 'Куриная грудка без кожи. Диетическое мясо для здорового питания.', 349.90, 'https://picsum.photos/seed/kurinaya-grudka/400/300', 80, true),
(38, 4, 'Куриные бёдра', 'kurinye-byodra', 'Куриные бёдра с кожей. Сочное мясо для запекания и жарки.', 299.90, 'https://picsum.photos/seed/kurinye-byodra/400/300', 100, true),
(39, 4, 'Говяжья вырезка', 'govyazhya-vyrezka', 'Говяжья вырезка высшего сорта. Нежное мясо для стейков и шашлыка.', 899.90, 'https://picsum.photos/seed/govyazhya-vyrezka/400/300', 40, true),
(40, 4, 'Свинная шея', 'svinnaya-sheya', 'Свинная шея для шашлыка и запекания. Мраморное мясо с сочным вкусом.', 449.90, 'https://picsum.photos/seed/svinnaya-sheya/400/300', 70, true),
(41, 4, 'Фарш говяжий', 'farsh-govyazhiy', 'Говяжий фарш из отборного мяса. Для котлет, бургеров и пасты.', 399.90, 'https://picsum.photos/seed/farsh-govyazhiy/400/300', 90, true),
(42, 4, 'Фарш смешанный', 'farsh-smeshannyy', 'Смешанный фарш из говядины и свинины. Универсальный для любых блюд.', 349.90, 'https://picsum.photos/seed/farsh-smeshannyy/400/300', 85, true),
(43, 4, 'Индейка филе', 'indyeyka-file', 'Филе индейки нежной текстуры. Диетическое мясо, богатое белком.', 499.90, 'https://picsum.photos/seed/indyeyka-file/400/300', 55, true),
(44, 4, 'Рёбра говяжьи', 'ryobra-govyazhi', 'Говяжьи рёбра для томления и запекания. Насыщенный мясной вкус.', 549.90, 'https://picsum.photos/seed/ryobra-govyazhi/400/300', 45, true),
(45, 4, 'Бекон', 'bekon', 'Тонко нарезанный бекон. Хрустящий дополнение к завтраку.', 399.90, 'https://picsum.photos/seed/bekon/400/300', 60, true),
(46, 4, 'Колбаса сервилат', 'kolbasa-servilat', 'Колбаса сервилат из отборного мяса. Деликатесная нарезка.', 599.90, 'https://picsum.photos/seed/kolbasa-servilat/400/300', 50, true),
(47, 4, 'Куриные крылья', 'kurinye-krylya', 'Куриные крылья для запекания и гриля. Хрустящая корочка и сочная мякоть.', 249.90, 'https://picsum.photos/seed/kurinye-krylya/400/300', 120, true),
(48, 4, 'Стейк рибай', 'steyk-ribay', 'Стейк рибай из мраморной говядины. Идеальная прожарка для гурманов.', 1299.90, 'https://picsum.photos/seed/steyk-ribay/400/300', 30, true),

-- Category 5: Рыба и морепродукты (IDs 49–58)
(49, 5, 'Лосось филе', 'losos-file', 'Филе лосося с ярким оранжевым цветом. Богат омега-3 жирными кислотами.', 799.90, 'https://picsum.photos/seed/losos-file/400/300', 40, true),
(50, 5, 'Скумбрия', 'skumbriya', 'Свежая скумбрия с металлическим блеском кожи. Идеальна для запекания на гриле.', 349.90, 'https://picsum.photos/seed/skumbriya/400/300', 60, true),
(51, 5, 'Минтай филе', 'mintay-file', 'Филе минтая нежной текстуры. Диетическая рыба для жарки и тушения.', 249.90, 'https://picsum.photos/seed/mintay-file/400/300', 80, true),
(52, 5, 'Треска', 'treska', 'Филе трески белоснежного цвета. Нежирная рыба для разнообразных рецептов.', 399.90, 'https://picsum.photos/seed/treska/400/300', 50, true),
(53, 5, 'Креветки тигровые', 'krevetki-tigrovye', 'Креветки тигровые крупного размера. Экзотический деликатес для изысканных блюд.', 699.90, 'https://picsum.photos/seed/krevetki-tigrovye/400/300', 30, true),
(54, 5, 'Кальмар', 'kalmar', 'Кальмар очищенный. Подходит для жарки, тушения и приготовления на гриле.', 299.90, 'https://picsum.photos/seed/kalmar/400/300', 70, true),
(55, 5, 'Сёмга', 'syomga', 'Сёмга свежемороженая. Роскошная рыба с насыщенным вкусом.', 899.90, 'https://picsum.photos/seed/syomga/400/300', 35, true),
(56, 5, 'Горбуша', 'gorbusa', 'Горбуша свежемороженая. Доступная красная рыба для повседневного стола.', 349.90, 'https://picsum.photos/seed/gorbusa/400/300', 55, true),
(57, 5, 'Сельдь слабосолёная', 'seld-slabosolenaya', 'Сельдь слабосолёная нарезка. Классическая закуска для любого застолья.', 199.90, 'https://picsum.photos/seed/seld-slabosolenaya/400/300', 90, true),
(58, 5, 'Мидии', 'midii', 'Мидии очищенные в раковинах. Морской деликатес для изысканных блюд.', 449.90, 'https://picsum.photos/seed/midii/400/300', 45, true),

-- Category 6: Напитки (IDs 59–70)
(59, 6, 'Вода питьевая 1.5л', 'voda-pitevaya-1.5l', 'Вода питьевая природная в бутылке 1.5 л. Чистота и свежесть.', 39.90, 'https://picsum.photos/seed/voda-pitevaya-1.5l/400/300', 400, true),
(60, 6, 'Сок яблочный', 'sok-yablochnyy', 'Сок яблочный прямого отжима. Натуральный вкус спелых яблок.', 89.90, 'https://picsum.photos/seed/sok-yablochnyy/400/300', 150, true),
(61, 6, 'Сок апельсиновый', 'sok-apelsinovyy', 'Сок апельсиновый свежего отжима. Яркий цитрусовый вкус.', 109.90, 'https://picsum.photos/seed/sok-apelsinovyy/400/300', 140, true),
(62, 6, 'Чай чёрный', 'chay-chyornyy', 'Чай чёрный байховый листовой. Насыщенный вкус для бодрящего напитка.', 249.90, 'https://picsum.photos/seed/chay-chyornyy/400/300', 120, true),
(63, 6, 'Чай зелёный', 'chay-zelyonyy', 'Чай зелёный листовой. Полезный напиток с тонким ароматом.', 269.90, 'https://picsum.photos/seed/chay-zelyonyy/400/300', 110, true),
(64, 6, 'Кофе молотый', 'kofe-molotyy', 'Кофе молотый из отборных зёрен. Насыщенный аромат для утреннего напитка.', 399.90, 'https://picsum.photos/seed/kofe-molotyy/400/300', 90, true),
(65, 6, 'Кофе в зёрнах', 'kofe-v-zernakh', 'Кофе в зёрнах арабика. Для тех, кто ценит свежий помол.', 549.90, 'https://picsum.photos/seed/kofe-v-zernakh/400/300', 70, true),
(66, 6, 'Квас', 'kvas', 'Квас хлебный натуральный. Традиционный освежающий напиток.', 69.90, 'https://picsum.photos/seed/kvas/400/300', 200, true),
(67, 6, 'Лимонад', 'limonad', 'Лимонад домашний. Освежающий напиток с натуральными вкусами.', 99.90, 'https://picsum.photos/seed/limonad/400/300', 180, true),
(68, 6, 'Компот', 'kompot', 'Компот из сухофруктов. Витаминный напиток для всей семьи.', 79.90, 'https://picsum.photos/seed/kompot/400/300', 160, true),
(69, 6, 'Энергетик', 'energetik', 'Энергетический напиток. Бодрящий эффект для активного дня.', 149.90, 'https://picsum.photos/seed/energetik/400/300', 130, true),
(70, 6, 'Минеральная вода газированная', 'mineralnaya-voda-gazirovannaya', 'Минеральная вода газированная. Насыщенная углекислотой для утоления жажды.', 59.90, 'https://picsum.photos/seed/mineralnaya-voda-gazirovannaya/400/300', 250, true),

-- Category 7: Хлеб и выпечка (IDs 71–80)
(71, 7, 'Батон нарезной', 'baton-nareznoy', 'Батон нарезной пшеничный. Свежая выпечка для повседневного стола.', 59.90, 'https://picsum.photos/seed/baton-nareznoy/400/300', 150, true),
(72, 7, 'Бородинский хлеб', 'borodinskiy-khleb', 'Хлеб Бородинский тёмный. Классический ржаной хлеб с ароматом кориандра.', 69.90, 'https://picsum.photos/seed/borodinskiy-khleb/400/300', 120, true),
(73, 7, 'Булочка с маком', 'bulochka-s-makom', 'Булочка с маком. Ароматная выпечка для чаепития.', 49.90, 'https://picsum.photos/seed/bulochka-s-makom/400/300', 100, true),
(74, 7, 'Пирожок с мясом', 'pirozhok-s-myasom', 'Пирожок с мясной начинкой. Домашняя выпечка с сочной начинкой.', 59.90, 'https://picsum.photos/seed/pirozhok-s-myasom/400/300', 90, true),
(75, 7, 'Круассан', 'kruassan', 'Круассан с тонкими слойками. Французская выпечка с масляным вкусом.', 79.90, 'https://picsum.photos/seed/kruassan/400/300', 80, true),
(76, 7, 'Хлеб цельнозерновой', 'khleb-tselnozernovoy', 'Хлеб цельнозерновой. Полезный хлеб с высоким содержанием клетчатки.', 89.90, 'https://picsum.photos/seed/khleb-tselnozernovoy/400/300', 110, true),
(77, 7, 'Лаваш', 'lavash', 'Лаваш тонкий армянский. Универсальная основа для шаурмы и закусок.', 49.90, 'https://picsum.photos/seed/lavash/400/300', 140, true),
(78, 7, 'Чебурек', 'cheburek', 'Чебурек с мясом. Хрустящая выпечка с сочной начинкой.', 69.90, 'https://picsum.photos/seed/cheburek/400/300', 70, true),
(79, 7, 'Пицца Маргарита', 'pitstsa-margarita', 'Пицца Маргарита с моцареллой. Классический итальянский рецепт.', 349.90, 'https://picsum.photos/seed/pitstsa-margarita/400/300', 50, true),
(80, 7, 'Выпечка домашняя', 'vypechka-domashnyaya', 'Выпечка домашняя на заказ. Свежие пирожки и булочки.', 129.90, 'https://picsum.photos/seed/vypechka-domashnyaya/400/300', 60, true),

-- Category 8: Замороженные продукты (IDs 81–90)
(81, 8, 'Пельмени домашние', 'pelmeni-domashnie', 'Пельмени домашние ручной лепки. Традиционное русское блюдо.', 299.90, 'https://picsum.photos/seed/pelmeni-domashnie/400/300', 100, true),
(82, 8, 'Вареники с картофелем', 'vareniki-s-kartofelem', 'Вареники с картофелем и луком. Домашний вкус в удобной упаковке.', 249.90, 'https://picsum.photos/seed/vareniki-s-kartofelem/400/300', 80, true),
(83, 8, 'Замороженные овощи', 'zamorozhennye-ovoshchi', 'Смесь замороженных овощей. Сохраняет все витамины и вкус.', 149.90, 'https://picsum.photos/seed/zamorozhennye-ovoshchi/400/300', 120, true),
(84, 8, 'Пицца замороженная', 'pitstsa-zamorozhennaya', 'Пицца замороженная с различными начинками. Быстрый ужин за 20 минут.', 349.90, 'https://picsum.photos/seed/pitstsa-zamorozhennaya/400/300', 60, true),
(85, 8, 'Мороженое пломбир', 'morozhenoye-plombir', 'Пломбир сливочный. Нежный десерт для жаркого дня.', 299.90, 'https://picsum.photos/seed/morozhenoye-plombir/400/300', 90, true),
(86, 8, 'Фри картофель', 'fri-kartofel', 'Картофель фри замороженный. Хрустящий и аппетитный гарнир.', 179.90, 'https://picsum.photos/seed/fri-kartofel/400/300', 110, true),
(87, 8, 'Хинкали', 'khinkali', 'Хинкали грузинские с мясом. Традиционное блюдо с сочной начинкой.', 399.90, 'https://picsum.photos/seed/khinkali/400/300', 50, true),
(88, 8, 'Борщ замороженный', 'borshch-zamorozhennyy', 'Борщ украинский замороженный. Полноценный обед за несколько минут.', 249.90, 'https://picsum.photos/seed/borshch-zamorozhennyy/400/300', 70, true),
(89, 8, 'Котлеты замороженные', 'kotlety-zamorozhennye', 'Котлеты замороженные из говядины. Быстрый и вкусный обед.', 329.90, 'https://picsum.photos/seed/kotlety-zamorozhennye/400/300', 55, true),
(90, 8, 'Равиоли', 'ravioli', 'Равиоли с начинкой из сыра. Итальянские пельмени с нежной начинкой.', 279.90, 'https://picsum.photos/seed/ravioli/400/300', 65, true),

-- Category 9: Сладости (IDs 91–100)
(91, 9, 'Шоколад молочный', 'shokolad-molochnyy', 'Шоколад молочный с печеньем. Любимый десерт для детей и взрослых.', 149.90, 'https://picsum.photos/seed/shokolad-molochnyy/400/300', 200, true),
(92, 9, 'Шоколад тёмный', 'shokolad-tyomnyy', 'Шоколад тёмный 72%. Насыщенный вкус для ценителей.', 169.90, 'https://picsum.photos/seed/shokolad-tyomnyy/400/300', 180, true),
(93, 9, 'Конфеты рафаэлло', 'konfety-rafaello', 'Конфеты Рафаэлло с кокосом и миндалем. Изысканный десерт.', 499.90, 'https://picsum.photos/seed/konfety-rafaello/400/300', 100, true),
(94, 9, 'Печенье овсяное', 'pechenye-ovsyanoye', 'Печенье овсяное с изюмом. Полезный перекус с клетчаткой.', 89.90, 'https://picsum.photos/seed/pechenye-ovsyanoye/400/300', 150, true),
(95, 9, 'Торт Наполеон', 'tort-napoleon', 'Торт Наполеон со сливочным кремом. Классический рецепт.', 599.90, 'https://picsum.photos/seed/tort-napoleon/400/300', 40, true),
(96, 9, 'Мёд натуральный', 'myod-naturalnyy', 'Мёд натуральный горный. Полезный продукт для иммунитета.', 399.90, 'https://picsum.photos/seed/myod-naturalnyy/400/300', 70, true),
(97, 9, 'Варенье клубничное', 'varenye-klubnichnoye', 'Варенье клубничное из спелых ягод. Домашний вкус.', 299.90, 'https://picsum.photos/seed/varenye-klubnichnoye/400/300', 90, true),
(98, 9, 'Зефир', 'zefir', 'Зефир ванильный. Лёгкий и воздушный десерт.', 179.90, 'https://picsum.photos/seed/zefir/400/300', 130, true),
(99, 9, 'Пастила яблочная', 'pastila-yablochnaya', 'Пастила яблочная натуральная. Традиционный русский десерт.', 249.90, 'https://picsum.photos/seed/pastila-yablochnaya/400/300', 80, true),
(100, 9, 'Шоколадный батончик', 'shokoladnyy-batonchik', 'Шоколадный батончик с орехами. Энергетический перекус.', 99.90, 'https://picsum.photos/seed/shokoladnyy-batonchik/400/300', 250, true),

-- Category 10: Бакалея (IDs 101–120)
(101, 10, 'Рис бурый', 'ris-buryy', 'Рис бурый круглозёрный. Полезная крупа для гарниров и салатов.', 149.90, 'https://picsum.photos/seed/ris-buryy/400/300', 200, true),
(102, 10, 'Гречка', 'grechka', 'Гречка ядрица высшего сорта. Классическая крупа для повседневного стола.', 99.90, 'https://picsum.photos/seed/grechka/400/300', 300, true),
(103, 10, 'Макароны спагетти', 'makarony-spagetti', 'Макароны спагетти из твёрдых сортов пшеницы. Итальянское качество.', 79.90, 'https://picsum.photos/seed/makarony-spagetti/400/300', 250, true),
(104, 10, 'Мука пшеничная', 'muka-pshenichnaya', 'Мука пшеничная высшего сорта. Для выпечки хлеба и кондитерских изделий.', 59.90, 'https://picsum.photos/seed/muka-pshenichnaya/400/300', 350, true),
(105, 10, 'Сахар песок', 'sakhar-pesok', 'Сахар-песок белый. Незаменимый ингредиент для напитков и выпечки.', 69.90, 'https://picsum.photos/seed/sakhar-pesok/400/300', 400, true),
(106, 10, 'Подсолнечное масло', 'podsolnechnoye-maslo', 'Масло подсолнечное рафинированное. Для жарки и заправки салатов.', 129.90, 'https://picsum.photos/seed/podsolnechnoye-maslo/400/300', 180, true),
(107, 10, 'Соль поваренная', 'sol-poverennaya', 'Соль поваренная йодированная. Необходимый продукт для любой кухни.', 39.90, 'https://picsum.photos/seed/sol-poverennaya/400/300', 500, true),
(108, 10, 'Чечевица', 'chechevitsa', 'Чечевица красная. Быстро разваривается, подходит для супов и каш.', 179.90, 'https://picsum.photos/seed/chechevitsa/400/300', 150, true),
(109, 10, 'Нут', 'nut', 'Нут крупный. Бобовый продукт для хумуса и салатов.', 199.90, 'https://picsum.photos/seed/nut/400/300', 120, true),
(110, 10, 'Кускус', 'kuskus', 'Кускус быстрого приготовления. Удобный гарнир для различных блюд.', 149.90, 'https://picsum.photos/seed/kuskus/400/300', 140, true),
(111, 10, 'Овсяные хлопья', 'ovsyanye-khlop-ya', 'Овсяные хлопья быстрого приготовления. Полезный завтрак.', 89.90, 'https://picsum.photos/seed/ovsyanye-khlop-ya/400/300', 220, true),
(112, 10, 'Горчица', 'gorchitsa', 'Горчица столовая русская. Острая приправа к мясным блюдам.', 79.90, 'https://picsum.photos/seed/gorchitsa/400/300', 160, true),
(113, 10, 'Уксус 9%', 'uksus-9', 'Уксус столовый 9%. Для маринадов и консервации.', 39.90, 'https://picsum.photos/seed/uksus-9/400/300', 300, true),
(114, 10, 'Майонез', 'mayonez', 'Майонез Провансаль. Классическая заправка для салатов.', 99.90, 'https://picsum.photos/seed/mayonez/400/300', 200, true),
(115, 10, 'Паста томатная', 'pasta-tomatnaya', 'Паста томатная густая. Для соусов, пиццы и запеканок.', 89.90, 'https://picsum.photos/seed/pasta-tomatnaya/400/300', 130, true),
(116, 10, 'Паприка копчёная', 'paprika-kopchyonaya', 'Паприка копчёная ароматная. Приправа с дымным вкусом.', 149.90, 'https://picsum.photos/seed/paprika-kopchyonaya/400/300', 100, true),
(117, 10, 'Зира', 'zira', 'Зира целая. Восточная приправа для мясных и рисовых блюд.', 199.90, 'https://picsum.photos/seed/zira/400/300', 80, true),
(118, 10, 'Корица', 'koritsa', 'Корица молотая. Ароматная приправа для выпечки и напитков.', 169.90, 'https://picsum.photos/seed/koritsa/400/300', 110, true),
(119, 10, 'Лавровый лист', 'lavrovyy-list', 'Лавровый лист сушёный. Незаменимая приправа для супов и рагу.', 49.90, 'https://picsum.photos/seed/lavrovyy-list/400/300', 250, true),
(120, 10, 'Перец чёрный молотый', 'perec-chyornyy-molotyy', 'Перец чёрный молотый. Универсальная приправа для любых блюд.', 89.90, 'https://picsum.photos/seed/perec-chyornyy-molotyy/400/300', 180, true);

-- Tags
INSERT INTO tags (id, name, slug) VALUES
(1, 'organic', 'organic'),
(2, 'sale', 'sale'),
(3, 'premium', 'premium'),
(4, 'vegan', 'vegan'),
(5, 'gluten-free', 'gluten-free'),
(6, 'imported', 'imported'),
(7, 'spicy', 'spicy'),
(8, 'local', 'local'),
(9, 'fresh', 'fresh'),
(10, 'bestseller', 'bestseller'),
(11, 'seasonal', 'seasonal'),
(12, 'low-fat', 'low-fat'),
(13, 'sugar-free', 'sugar-free'),
(14, 'eco', 'eco'),
(15, 'bulk', 'bulk'),
(16, 'baby-food', 'baby-food'),
(17, 'sports', 'sports'),
(18, 'keto', 'keto'),
(19, 'halal', 'halal'),
(20, 'kosher', 'kosher'),
(21, 'non-gmo', 'non-gmo'),
(22, 'fortified', 'fortified'),
(23, 'artisanal', 'artisanal'),
(24, 'craft', 'craft'),
(25, 'clearance', 'clearance');

-- Product ↔ Tag
INSERT INTO product_tags (product_id, tag_id) VALUES
-- Product 1 (mod10=1): base 1,9,21; cat1 add 1 (dup) → 1,9,21
(1, 1), (1, 9), (1, 21),
-- Product 2 (mod10=2): base 8,10; cat1 add 1 → 1,8,10
(2, 1), (2, 8), (2, 10),
-- Product 3 (mod10=3): base 4,9; cat1 add 1 → 1,4,9
(3, 1), (3, 4), (3, 9),
-- Product 4 (mod10=4): base 2,10; cat1 add 1 → 1,2,10
(4, 1), (4, 2), (4, 10),
-- Product 5 (mod10=5): base 5,18; cat1 add 1 → 1,5,18
(5, 1), (5, 5), (5, 18),
-- Product 6 (mod10=6): base 6,3; cat1 add 1 → 1,3,6
(6, 1), (6, 3), (6, 6),
-- Product 7 (mod10=7): base 7,14; cat1 add 1 → 1,7,14
(7, 1), (7, 7), (7, 14),
-- Product 8 (mod10=8): base 12,16; cat1 add 1 → 1,12,16
(8, 1), (8, 12), (8, 16),
-- Product 9 (mod10=9): base 15,22; cat1 add 1 → 1,15,22
(9, 1), (9, 15), (9, 22),
-- Product 10 (mod10=0): base 9,10; cat1 add 1 → 1,9,10
(10, 1), (10, 9), (10, 10),
-- Product 11 (mod10=1): base 1,9,21; cat1 add 1 (dup) → 1,9,21
(11, 1), (11, 9), (11, 21),
-- Product 12 (mod10=2): base 8,10; cat1 add 1 → 1,8,10
(12, 1), (12, 8), (12, 10),

-- Product 13 (mod10=3): base 4,9; cat2 add 9 (dup) → 4,9
(13, 4), (13, 9),
-- Product 14 (mod10=4): base 2,10; cat2 add 9 → 2,9,10
(14, 2), (14, 9), (14, 10),
-- Product 15 (mod10=5): base 5,18; cat2 add 9 → 5,9,18
(15, 5), (15, 9), (15, 18),
-- Product 16 (mod10=6): base 6,3; cat2 add 9 → 3,6,9
(16, 3), (16, 6), (16, 9),
-- Product 17 (mod10=7): base 7,14; cat2 add 9 → 7,9,14
(17, 7), (17, 9), (17, 14),
-- Product 18 (mod10=8): base 12,16; cat2 add 9 → 9,12,16
(18, 9), (18, 12), (18, 16),
-- Product 19 (mod10=9): base 15,22; cat2 add 9 → 9,15,22
(19, 9), (19, 15), (19, 22),
-- Product 20 (mod10=0): base 9,10; cat2 add 9 (dup) → 9,10
(20, 9), (20, 10),
-- Product 21 (mod10=1): base 1,9,21; cat2 add 9 (dup) → 1,9,21
(21, 1), (21, 9), (21, 21),
-- Product 22 (mod10=2): base 8,10; cat2 add 9 → 8,9,10
(22, 8), (22, 9), (22, 10),
-- Product 23 (mod10=3): base 4,9; cat2 add 9 (dup) → 4,9
(23, 4), (23, 9),
-- Product 24 (mod10=4): base 2,10; cat2 add 9 → 2,9,10
(24, 2), (24, 9), (24, 10),

-- Product 25 (mod10=5): base 5,18; cat3 add 8 → 5,8,18
(25, 5), (25, 8), (25, 18),
-- Product 26 (mod10=6): base 6,3; cat3 add 8 → 3,6,8
(26, 3), (26, 6), (26, 8),
-- Product 27 (mod10=7): base 7,14; cat3 add 8 → 7,8,14
(27, 7), (27, 8), (27, 14),
-- Product 28 (mod10=8): base 12,16; cat3 add 8 → 8,12,16
(28, 8), (28, 12), (28, 16),
-- Product 29 (mod10=9): base 15,22; cat3 add 8 → 8,15,22
(29, 8), (29, 15), (29, 22),
-- Product 30 (mod10=0): base 9,10; cat3 add 8 → 8,9,10
(30, 8), (30, 9), (30, 10),
-- Product 31 (mod10=1): base 1,9,21; cat3 add 8 → 1,8,9,21
(31, 1), (31, 8), (31, 9), (31, 21),
-- Product 32 (mod10=2): base 8,10; cat3 add 8 (dup) → 8,10
(32, 8), (32, 10),
-- Product 33 (mod10=3): base 4,9; cat3 add 8 → 4,8,9
(33, 4), (33, 8), (33, 9),
-- Product 34 (mod10=4): base 2,10; cat3 add 8 → 2,8,10
(34, 2), (34, 8), (34, 10),
-- Product 35 (mod10=5): base 5,18; cat3 add 8 → 5,8,18
(35, 5), (35, 8), (35, 18),
-- Product 36 (mod10=6): base 6,3; cat3 add 8 → 3,6,8
(36, 3), (36, 6), (36, 8),

-- Product 37 (mod10=7): base 7,14; cat4 37%3=1 (no halal) → 7,14
(37, 7), (37, 14),
-- Product 38 (mod10=8): base 12,16; cat4 38%3=2 (no halal) → 12,16
(38, 12), (38, 16),
-- Product 39 (mod10=9): base 15,22; cat4 39%3=0 add 19 → 15,19,22
(39, 15), (39, 19), (39, 22),
-- Product 40 (mod10=0): base 9,10; cat4 40%3=1 (no halal) → 9,10
(40, 9), (40, 10),
-- Product 41 (mod10=1): base 1,9,21; cat4 41%3=2 (no halal) → 1,9,21
(41, 1), (41, 9), (41, 21),
-- Product 42 (mod10=2): base 8,10; cat4 42%3=0 add 19 → 8,10,19
(42, 8), (42, 10), (42, 19),
-- Product 43 (mod10=3): base 4,9; cat4 43%3=1 (no halal) → 4,9
(43, 4), (43, 9),
-- Product 44 (mod10=4): base 2,10; cat4 44%3=2 (no halal) → 2,10
(44, 2), (44, 10),
-- Product 45 (mod10=5): base 5,18; cat4 45%3=0 add 19 → 5,18,19
(45, 5), (45, 18), (45, 19),
-- Product 46 (mod10=6): base 6,3; cat4 46%3=1 (no halal) → 3,6
(46, 3), (46, 6),
-- Product 47 (mod10=7): base 7,14; cat4 47%3=2 (no halal) → 7,14
(47, 7), (47, 14),
-- Product 48 (mod10=8): base 12,16; cat4 48%3=0 add 19 → 12,16,19
(48, 12), (48, 16), (48, 19),

-- Product 49 (mod10=9): base 15,22; cat5 add 5 → 5,15,22
(49, 5), (49, 15), (49, 22),
-- Product 50 (mod10=0): base 9,10; cat5 add 5 → 5,9,10
(50, 5), (50, 9), (50, 10),
-- Product 51 (mod10=1): base 1,9,21; cat5 add 5 → 1,5,9,21
(51, 1), (51, 5), (51, 9), (51, 21),
-- Product 52 (mod10=2): base 8,10; cat5 add 5 → 5,8,10
(52, 5), (52, 8), (52, 10),
-- Product 53 (mod10=3): base 4,9; cat5 add 5 → 4,5,9
(53, 4), (53, 5), (53, 9),
-- Product 54 (mod10=4): base 2,10; cat5 add 5 → 2,5,10
(54, 2), (54, 5), (54, 10),
-- Product 55 (mod10=5): base 5,18; cat5 add 5 (dup) → 5,18
(55, 5), (55, 18),
-- Product 56 (mod10=6): base 6,3; cat5 add 5 → 3,5,6
(56, 3), (56, 5), (56, 6),
-- Product 57 (mod10=7): base 7,14; cat5 add 5 → 5,7,14
(57, 5), (57, 7), (57, 14),
-- Product 58 (mod10=8): base 12,16; cat5 add 5 → 5,12,16
(58, 5), (58, 12), (58, 16),

-- Product 59 (mod10=9): base 15,22; cat6 (none) → 15,22
(59, 15), (59, 22),
-- Product 60 (mod10=0): base 9,10; cat6 (none) → 9,10
(60, 9), (60, 10),
-- Product 61 (mod10=1): base 1,9,21; cat6 (none) → 1,9,21
(61, 1), (61, 9), (61, 21),
-- Product 62 (mod10=2): base 8,10; cat6 (none) → 8,10
(62, 8), (62, 10),
-- Product 63 (mod10=3): base 4,9; cat6 (none) → 4,9
(63, 4), (63, 9),
-- Product 64 (mod10=4): base 2,10; cat6 (none) → 2,10
(64, 2), (64, 10),
-- Product 65 (mod10=5): base 5,18; cat6 (none) → 5,18
(65, 5), (65, 18),
-- Product 66 (mod10=6): base 6,3; cat6 (none) → 3,6
(66, 3), (66, 6),
-- Product 67 (mod10=7): base 7,14; cat6 (none) → 7,14
(67, 7), (67, 14),
-- Product 68 (mod10=8): base 12,16; cat6 (none) → 12,16
(68, 12), (68, 16),
-- Product 69 (mod10=9): base 15,22; cat6 (none) → 15,22
(69, 15), (69, 22),
-- Product 70 (mod10=0): base 9,10; cat6 (none) → 9,10
(70, 9), (70, 10),

-- Product 71 (mod10=1): base 1,9,21; cat7 (none) → 1,9,21
(71, 1), (71, 9), (71, 21),
-- Product 72 (mod10=2): base 8,10; cat7 (none) → 8,10
(72, 8), (72, 10),
-- Product 73 (mod10=3): base 4,9; cat7 (none) → 4,9
(73, 4), (73, 9),
-- Product 74 (mod10=4): base 2,10; cat7 (none) → 2,10
(74, 2), (74, 10),
-- Product 75 (mod10=5): base 5,18; cat7 (none) → 5,18
(75, 5), (75, 18),
-- Product 76 (mod10=6): base 6,3; cat7 (none) → 3,6
(76, 3), (76, 6),
-- Product 77 (mod10=7): base 7,14; cat7 (none) → 7,14
(77, 7), (77, 14),
-- Product 78 (mod10=8): base 12,16; cat7 (none) → 12,16
(78, 12), (78, 16),
-- Product 79 (mod10=9): base 15,22; cat7 (none) → 15,22
(79, 15), (79, 22),
-- Product 80 (mod10=0): base 9,10; cat7 (none) → 9,10
(80, 9), (80, 10),

-- Product 81 (mod10=1): base 1,9,21; cat8 (none) → 1,9,21
(81, 1), (81, 9), (81, 21),
-- Product 82 (mod10=2): base 8,10; cat8 (none) → 8,10
(82, 8), (82, 10),
-- Product 83 (mod10=3): base 4,9; cat8 (none) → 4,9
(83, 4), (83, 9),
-- Product 84 (mod10=4): base 2,10; cat8 (none) → 2,10
(84, 2), (84, 10),
-- Product 85 (mod10=5): base 5,18; cat8 (none) → 5,18
(85, 5), (85, 18),
-- Product 86 (mod10=6): base 6,3; cat8 (none) → 3,6
(86, 3), (86, 6),
-- Product 87 (mod10=7): base 7,14; cat8 (none) → 7,14
(87, 7), (87, 14),
-- Product 88 (mod10=8): base 12,16; cat8 (none) → 12,16
(88, 12), (88, 16),
-- Product 89 (mod10=9): base 15,22; cat8 (none) → 15,22
(89, 15), (89, 22),
-- Product 90 (mod10=0): base 9,10; cat8 (none) → 9,10
(90, 9), (90, 10),

-- Product 91 (mod10=1): base 1,9,21; cat9 91%4=3 (no sugar-free) → 1,9,21
(91, 1), (91, 9), (91, 21),
-- Product 92 (mod10=2): base 8,10; cat9 92%4=0 add 13 → 8,10,13
(92, 8), (92, 10), (92, 13),
-- Product 93 (mod10=3): base 4,9; cat9 93%4=1 (no sugar-free) → 4,9
(93, 4), (93, 9),
-- Product 94 (mod10=4): base 2,10; cat9 94%4=2 (no sugar-free) → 2,10
(94, 2), (94, 10),
-- Product 95 (mod10=5): base 5,18; cat9 95%4=3 (no sugar-free) → 5,18
(95, 5), (95, 18),
-- Product 96 (mod10=6): base 6,3; cat9 96%4=0 add 13 → 3,6,13
(96, 3), (96, 6), (96, 13),
-- Product 97 (mod10=7): base 7,14; cat9 97%4=1 (no sugar-free) → 7,14
(97, 7), (97, 14),
-- Product 98 (mod10=8): base 12,16; cat9 98%4=2 (no sugar-free) → 12,16
(98, 12), (98, 16),
-- Product 99 (mod10=9): base 15,22; cat9 99%4=3 (no sugar-free) → 15,22
(99, 15), (99, 22),
-- Product 100 (mod10=0): base 9,10; cat9 100%4=0 add 13 → 9,10,13
(100, 9), (100, 10), (100, 13),

-- Product 101 (mod10=1): base 1,9,21; cat10 101%5=1 (no add 1) → 1,9,21
(101, 1), (101, 9), (101, 21),
-- Product 102 (mod10=2): base 8,10; cat10 102%5=2 (no add 1) → 8,10
(102, 8), (102, 10),
-- Product 103 (mod10=3): base 4,9; cat10 103%5=3 (no add 1) → 4,9
(103, 4), (103, 9),
-- Product 104 (mod10=4): base 2,10; cat10 104%5=4 (no add 1) → 2,10
(104, 2), (104, 10),
-- Product 105 (mod10=5): base 5,18; cat10 105%5=0 add 1 → 1,5,18
(105, 1), (105, 5), (105, 18),
-- Product 106 (mod10=6): base 6,3; cat10 106%5=1 (no add 1) → 3,6
(106, 3), (106, 6),
-- Product 107 (mod10=7): base 7,14; cat10 107%5=2 (no add 1) → 7,14
(107, 7), (107, 14),
-- Product 108 (mod10=8): base 12,16; cat10 108%5=3 (no add 1) → 12,16
(108, 12), (108, 16),
-- Product 109 (mod10=9): base 15,22; cat10 109%5=4 (no add 1) → 15,22
(109, 15), (109, 22),
-- Product 110 (mod10=0): base 9,10; cat10 110%5=0 add 1 → 1,9,10
(110, 1), (110, 9), (110, 10),
-- Product 111 (mod10=1): base 1,9,21; cat10 111%5=1 (no add 1) → 1,9,21
(111, 1), (111, 9), (111, 21),
-- Product 112 (mod10=2): base 8,10; cat10 112%5=2 (no add 1) → 8,10
(112, 8), (112, 10),
-- Product 113 (mod10=3): base 4,9; cat10 113%5=3 (no add 1) → 4,9
(113, 4), (113, 9),
-- Product 114 (mod10=4): base 2,10; cat10 114%5=4 (no add 1) → 2,10
(114, 2), (114, 10),
-- Product 115 (mod10=5): base 5,18; cat10 115%5=0 add 1 → 1,5,18
(115, 1), (115, 5), (115, 18),
-- Product 116 (mod10=6): base 6,3; cat10 116%5=1 (no add 1) → 3,6
(116, 3), (116, 6),
-- Product 117 (mod10=7): base 7,14; cat10 117%5=2 (no add 1) → 7,14
(117, 7), (117, 14),
-- Product 118 (mod10=8): base 12,16; cat10 118%5=3 (no add 1) → 12,16
(118, 12), (118, 16),
-- Product 119 (mod10=9): base 15,22; cat10 119%5=4 (no add 1) → 15,22
(119, 15), (119, 22),
-- Product 120 (mod10=0): base 9,10; cat10 120%5=0 add 1 → 1,9,10
(120, 1), (120, 9), (120, 10);

-- Manager
INSERT INTO managers (id, telegram_id, username, role, is_active) VALUES
(1, 7086096812, 'Ansty_Max', 'admin', true);

COMMIT;

-- IMPORTANT:
-- Replace telegram_id=7086096812
-- with the real Telegram numeric ID of @Ansty_Max
