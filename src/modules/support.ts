import { Context } from 'telegraf';
import { supportRepo } from '../repositories/support.repo.js';
import { usersRepo } from '../repositories/users.repo.js';
import { managersRepo } from '../repositories/managers.repo.js';

export function supportModule(bot: any) {
  bot.hears('💬 Связаться с менеджером', async (ctx: any) => {
    if (ctx.session) ctx.session.supportMode = true;
    return ctx.reply(
      '💬 Напишите ваше сообщение, и мы передадим его менеджеру.\n\n' +
        'Для возврата нажмите /start',
    );
  });
}

export async function handleSupportMessage(ctx: any, text: string): Promise<boolean> {
  if (!ctx.session?.supportMode) return false;
  if (!ctx.from) return false;

  const user = await usersRepo.findOrCreate(ctx.from.id, ctx.from.username, ctx.from.first_name);
  await supportRepo.create(user.id, text);
  await ctx.reply('✅ Сообщение отправлено менеджеру. Ожидайте ответа.');

  const managers = await managersRepo.getActive();
  for (const manager of managers) {
    const msg =
      `💬 *Сообщение от клиента*\n` +
      `Имя: ${user.first_name ?? '—'} ${user.username ? `@${user.username}` : ''}\n` +
      `Telegram ID: ${user.telegram_id}\n\n` +
      `${text}`;

    try {
      await ctx.telegram.sendMessage(String(manager.telegram_id), msg, {
        parse_mode: 'Markdown',
      });
    } catch {
      console.error(`Failed to notify manager ${manager.telegram_id}`);
    }
  }

  if (managers.length === 0) {
    console.warn('No active managers found to notify');
  }

  return true;
}
