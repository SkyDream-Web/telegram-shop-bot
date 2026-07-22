import { Telegraf, session } from 'telegraf';
import { customerModule } from '../modules/customer.js';
import { catalogModule } from '../modules/catalog.js';
import { cartModule } from '../modules/cart.js';
import { orderModule } from '../modules/order.js';
import { deliveryModule } from '../modules/delivery.js';
import { supportModule } from '../modules/support.js';
import type { SessionData } from '../types/index.js';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Bot = Telegraf<any>;

export function setupBot(bot: Bot) {
  bot.use(session());

  customerModule(bot);
  catalogModule(bot);
  cartModule(bot);
  orderModule(bot);
  deliveryModule(bot);
  supportModule(bot);
}
