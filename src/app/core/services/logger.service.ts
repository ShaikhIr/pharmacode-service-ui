import { Injectable } from '@angular/core';
import { environment } from '@env/environment';

type Level = 'debug' | 'info' | 'warn' | 'error';
const ORDER: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };

@Injectable({ providedIn: 'root' })
export class LoggerService {
  private readonly threshold = ORDER[environment.logLevel];

  debug(...args: unknown[]): void {
    this.log('debug', args);
  }
  info(...args: unknown[]): void {
    this.log('info', args);
  }
  warn(...args: unknown[]): void {
    this.log('warn', args);
  }
  error(...args: unknown[]): void {
    this.log('error', args);
  }

  private log(level: Level, args: unknown[]): void {
    if (ORDER[level] < this.threshold) return;
    const tag = `[${level.toUpperCase()}]`;
    if (level === 'error') console.error(tag, ...args);
    else if (level === 'warn') console.warn(tag, ...args);
    else console.log(tag, ...args);
  }
}
