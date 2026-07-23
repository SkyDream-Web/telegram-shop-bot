# Smoke Test Checklist: RLS + SECURITY DEFINER

## Test 1: Bot startup

| Step | Action | Expected | Actual | Pass/Fail |
|------|--------|----------|--------|-----------|
| 1 | Start bot | Logs: "Bot started successfully" | | |
| 2 | No startup errors | No exceptions in logs | | |

## Test 2: Catalog (anon access)

| Step | Action | Expected | Actual | Pass/Fail |
|------|--------|----------|--------|-----------|
| 1 | Send /start | Bot shows welcome message | | |
| 2 | Click "Каталог" | Products listed (21 items) | | |
| 3 | Click category "Пицца" | 7 pizza products shown | | |
| 4 | Click product "Маргарита" | Product details shown | | |

## Test 3: Cart operations

| Step | Action | Expected | Actual | Pass/Fail |
|------|--------|----------|--------|-----------|
| 1 | Add "Маргарита" to cart | "Добавлено в корзину" | | |
| 2 | Add "Кола" to cart | "Добавлено в корзину" | | |
| 3 | View cart | Shows 2 items, correct prices | | |
| 4 | Change quantity of "Маргарита" to 3 | Quantity updated | | |
| 5 | Cart total recalculated | Correct total | | |

## Test 4: Checkout flow

| Step | Action | Expected | Actual | Pass/Fail |
|------|--------|----------|--------|-----------|
| 1 | Click "Оформить заказ" | Address selection shown | | |
| 2 | Select address "Дом" | Date selection shown | | |
| 3 | Select date | Time selection shown | | |
| 4 | Select time "12:00 — 15:00" | Confirmation screen shown | | |
| 5 | Confirm order | "Заказ #X создан!" message | | |

## Test 5: Order verification (database)

| Step | Action | Expected | Actual | Pass/Fail |
|------|--------|----------|--------|-----------|
| 1 | Query orders table | New order exists | | |
| 2 | Check total_price | Correct (490*3 + 120 = 1590) | | |
| 3 | Check order_items | 2 rows (Маргарита x3, Кола x1) | | |
| 4 | Check products stock | Decremented correctly | | |
| 5 | Check cart_items | Cart cleared (0 items) | | |
| 6 | Check order_status_history | Status = 'new' logged | | |

## Test 6: Manager notification

| Step | Action | Expected | Actual | Pass/Fail |
|------|--------|----------|--------|-----------|
| 1 | Check manager chat | Notification received | | |
| 2 | Verify message content | Order ID, items, address shown | | |

## Test 7: Security - Anon access blocked

| Step | Action | Expected | Actual | Pass/Fail |
|------|--------|----------|--------|-----------|
| 1 | `SET ROLE anon; SELECT * FROM users` | ERROR or 0 rows | | |
| 2 | `SET ROLE anon; SELECT * FROM orders` | ERROR or 0 rows | | |
| 3 | `SET ROLE anon; SELECT * FROM addresses` | ERROR or 0 rows | | |
| 4 | `SET ROLE anon; SELECT * FROM managers` | ERROR or 0 rows | | |

## Test 8: Security - Anon catalog access allowed

| Step | Action | Expected | Actual | Pass/Fail |
|------|--------|----------|--------|-----------|
| 1 | `SET ROLE anon; SELECT * FROM products` | Returns 21 rows | | |
| 2 | `SET ROLE anon; SELECT * FROM categories` | Returns 3 rows | | |

## Test 9: Security - Service role bypasses RLS

| Step | Action | Expected | Actual | Pass/Fail |
|------|--------|----------|--------|-----------|
| 1 | Bot reads users table | Returns all users | | |
| 2 | Bot reads orders table | Returns all orders | | |
| 3 | Bot calls create_order_atomic | Order created successfully | | |

## Test 10: Negative scenarios

| Step | Action | Expected | Actual | Pass/Fail |
|------|--------|----------|--------|-----------|
| 1 | Checkout with empty cart | "Корзина пуста" message | | |
| 2 | Checkout with out-of-stock item | "Недостаточно товара" error | | |
| 3 | Checkout with deleted product | "Товар не найден" error | | |

## Rollback test (optional, on staging only)

| Step | Action | Expected | Actual | Pass/Fail |
|------|--------|----------|--------|-----------|
| 1 | Apply rollback migration | Success | | |
| 2 | Verify anon has full access again | Can read users, orders, etc. | | |
| 3 | Re-apply forward migration | Success | | |
| 4 | Verify RLS re-enabled | Anon blocked again | | |
