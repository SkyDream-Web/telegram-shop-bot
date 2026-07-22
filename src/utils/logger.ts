import { env } from '../config/env.js';

type LogLevel = 'info' | 'warn' | 'error' | 'debug';

function ts(): string {
  return new Date().toISOString();
}

function fmt(level: LogLevel, msg: string): string {
  return `[${ts()}] [${level.toUpperCase().padEnd(5)}] ${msg}`;
}

export const logger = {
  info(msg: string, ...args: unknown[]) {
    console.log(fmt('info', msg), ...args);
  },
  warn(msg: string, ...args: unknown[]) {
    console.warn(fmt('warn', msg), ...args);
  },
  error(msg: string, ...args: unknown[]) {
    console.error(fmt('error', msg), ...args);
  },
  debug(msg: string, ...args: unknown[]) {
    if (env.nodeEnv === 'development') {
      console.debug(fmt('debug', msg), ...args);
    }
  },
};
