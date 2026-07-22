import { Scenes } from 'telegraf';
import { customerModule } from '../modules/customer.js';
import { catalogModule } from '../modules/catalog.js';
import { cartModule } from '../modules/cart.js';
import { orderModule } from '../modules/order.js';
import { deliveryModule } from '../modules/delivery.js';
import { supportModule, handleSupportMessage } from '../modules/support.js';
import { searchModule } from '../modules/search.js';
import { checkoutScene } from '../modules/checkout.js';
import { usersRepo } from '../repositories/users.repo.js';
import { managersRepo } from '../repositories/managers.repo.js';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyBot = Scenes.Stage<Scenes.WizardContext> & { use: any; on: any; hears: any; action: any };

export function setupBot(bot: any) {
  const stage = new Scenes.Stage([checkoutScene]);

  bot.use(stage.middleware());

  bot.use(async (ctx: any, next: () => Promise<void>) => {
    try {
      await next();
    } catch (err) {
      console.error('Bot error:', err);
      try {
        await ctx.reply('Произошла ошибка. Попробуйте позже или нажмите /start');
      } catch {}
    }
  });

  bot.use(async (ctx: any, next: () => Promise<void>) => {
    if (ctx.from) {
      try {
        const user = await usersRepo.findOrCreate(
          ctx.from.id,
          ctx.from.username,
          ctx.from.first_name,
        );
        const manager = await managersRepo.getByTelegramId(ctx.from.id);
        ctx.__user = user;
        ctx.__isManager = !!manager;
      } catch {}
    }
    return next();
  });

  customerModule(bot);
  catalogModule(bot);
  searchModule(bot);
  cartModule(bot);
  orderModule(bot);
  deliveryModule(bot);
  supportModule(bot);

  bot.on('text', async (ctx: any, next: () => Promise<void>) => {
    const text = ctx.message?.text;
    if (!text) return next();
    if (await handleSupportMessage(ctx, text)) return;
    return next();
  });
}
