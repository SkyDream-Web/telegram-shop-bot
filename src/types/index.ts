export type OrderStatus =
  | 'new'
  | 'confirmed'
  | 'preparing'
  | 'delivering'
  | 'completed'
  | 'cancelled';

export type ManagerRole = 'admin' | 'manager' | 'courier';

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: '🆕 Новый',
  confirmed: '✅ Подтверждён',
  preparing: '👨‍🍳 Готовится',
  delivering: '🚚 В доставке',
  completed: '📦 Доставлен',
  cancelled: '❌ Отменён',
};

export const MANAGER_ROLE_LABELS: Record<ManagerRole, string> = {
  admin: '👑 Администратор',
  manager: '💼 Менеджер',
  courier: '🛵 Курьер',
};

export interface Category {
  id: number;
  name: string;
  slug: string;
  image_url: string | null;
  sort_order: number;
  created_at: string;
}

export interface Product {
  id: number;
  category_id: number;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  image_url: string | null;
  stock: number;
  is_active: boolean;
  created_at: string;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export interface ProductTag {
  product_id: number;
  tag_id: number;
}

export interface User {
  id: number;
  telegram_id: number;
  username: string | null;
  first_name: string | null;
  phone: string | null;
  created_at: string;
}

export interface Address {
  id: number;
  user_id: number;
  label: string;
  address_text: string;
  latitude: number | null;
  longitude: number | null;
  is_default: boolean;
  created_at: string;
}

export interface Cart {
  id: number;
  user_id: number;
  created_at: string;
}

export interface CartItem {
  id: number;
  cart_id: number;
  product_id: number;
  quantity: number;
  created_at: string;
}

export interface CartItemWithProduct extends CartItem {
  product: Product;
}

export interface Order {
  id: number;
  user_id: number | null;
  address_id: number | null;
  status: OrderStatus;
  delivery_date: string | null;
  delivery_time: string | null;
  total_price: number;
  notes: string | null;
  checkout_token: string | null;
  delivery_address_text: string | null;
  delivery_address_label: string | null;
  delivery_latitude: number | null;
  delivery_longitude: number | null;
  customer_phone: string | null;
  customer_name: string | null;
  customer_username: string | null;
  created_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number;
  product_id: number | null;
  quantity: number;
  price: number;
  product_name: string | null;
  product_image_url: string | null;
}

export interface OrderWithItems extends Order {
  items: (OrderItem & { product: Product | null })[];
  user: User | null;
  address: Address | null;
}

export interface OrderStatusHistory {
  id: number;
  order_id: number;
  status: OrderStatus;
  changed_by: number | null;
  notes: string | null;
  created_at: string;
}

export interface Manager {
  id: number;
  telegram_id: number;
  username: string | null;
  role: ManagerRole;
  is_active: boolean;
  created_at: string;
}

export interface SupportMessage {
  id: number;
  user_id: number;
  message: string;
  reply: string | null;
  is_resolved: boolean;
  created_at: string;
}
