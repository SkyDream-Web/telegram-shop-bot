import { Scenes } from 'telegraf';
import type { CartItemWithProduct, User } from './index.js';

export interface SessionData extends Scenes.WizardSessionData {
  awaitingAddress?: boolean;
  supportMode?: boolean;
  awaitingNameChoice?: boolean;
  awaitingCustomName?: boolean;
}

export interface WizardState {
  items: CartItemWithProduct[];
  addressId: number | null;
  deliveryDate: string | null;
  deliveryTime: string | null;
  awaitingAddress: boolean;
  confirming: boolean;
  orderCreated: boolean;
}

export type BotContext = Scenes.WizardContext<SessionData>;

export type CheckoutContext = BotContext & {
  wizard: BotContext['wizard'] & { state: WizardState };
};

export type SimpleBotContext = BotContext & {
  session: SessionData;
  wizard: never;
  scene: never;
};

export function getSession(ctx: BotContext): SessionData {
  return ctx.session as unknown as SessionData;
}
