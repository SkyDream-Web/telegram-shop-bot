import { z } from 'zod';

export const addressInputSchema = z.object({
  label: z.string().min(1, 'Метка обязательна').max(100),
  addressText: z.string().min(5, 'Введите корректный адрес').max(500),
  latitude: z.number().min(-90).max(90).nullable().optional(),
  longitude: z.number().min(-180).max(180).nullable().optional(),
});

export const deliveryDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Неверный формат даты');

export const deliveryTimeSchema = z.string().min(1, 'Выберите время доставки');

export const searchQuerySchema = z.string().min(1, 'Введите поисковый запрос').max(200);

export const displayNameSchema = z.string().trim().min(1, 'Имя не может быть пустым').max(100, 'Имя слишком длинное (максимум 100 символов)');

export const orderCreateSchema = z.object({
  userId: z.number().positive(),
  addressId: z.number().positive().nullable(),
  items: z.array(z.object({
    productId: z.number().positive(),
    quantity: z.number().positive().int(),
    price: z.number().positive(),
  })).min(1, 'Заказ должен содержать товары'),
  deliveryDate: z.string().nullable().optional(),
  deliveryTime: z.string().nullable().optional(),
  notes: z.string().max(500).nullable().optional(),
});

export function validateAddressInput(data: unknown) {
  return addressInputSchema.safeParse(data);
}

export function validateSearchQuery(query: string) {
  return searchQuerySchema.safeParse(query.trim());
}

export function validateDisplayName(name: string) {
  return displayNameSchema.safeParse(name);
}

export function validateOrderCreate(data: unknown) {
  return orderCreateSchema.safeParse(data);
}
