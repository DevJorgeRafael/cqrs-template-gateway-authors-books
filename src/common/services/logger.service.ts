import {
  Injectable,
  LoggerService as NestLoggerService,
  Scope,
} from '@nestjs/common';
import pino, { Logger as PinoLogger } from 'pino';

export type LogLevel = 'error' | 'warn' | 'log' | 'debug' | 'verbose';

// Pino level mapping (Pino uses different level names)
const PINO_LEVELS: Record<LogLevel, string> = {
  error: 'error',
  warn: 'warn',
  log: 'info',
  debug: 'debug',
  verbose: 'trace',
};

const LOG_LEVELS: Record<LogLevel, number> = {
  error: 0,
  warn: 1,
  log: 2,
  debug: 3,
  verbose: 4,
};

function sanitizeLogMessage(message: any): any {
  if (message === null || message === undefined) {
    return message;
  }

  if (typeof message === 'object') {
    try {
      const sanitized = { ...message };
      const sensitiveKeys = ['password', 'oldPassword', 'newPassword', 'token', 'accessToken', 'refreshToken'];
      for (const key of Object.keys(sanitized)) {
        if (sensitiveKeys.some(sk => key.toLowerCase().includes(sk.toLowerCase()))) {
          sanitized[key] = '***';
        } else if (typeof sanitized[key] === 'object') {
          sanitized[key] = sanitizeLogMessage(sanitized[key]);
        }
      }
      return sanitized;
    } catch {
      return message;
    }
  }

  if (typeof message === 'string') {
    if (message.trim().startsWith('{') || message.trim().startsWith('[')) {
      try {
        const parsed = JSON.parse(message);
        const sanitized = sanitizeLogMessage(parsed);
        return JSON.stringify(sanitized);
      } catch {}
    }

    return message.replace(
      /("password"|"oldPassword"|"newPassword"|"token"|"accessToken"|"refreshToken")\s*:\s*("[^"]+"|[^,\}\]]+)/gi,
      '$1:"***"'
    );
  }

  return message;
}

@Injectable({ scope: Scope.TRANSIENT })
export class LoggerService implements NestLoggerService {
  private context?: string;
  private static pinoInstance: PinoLogger;
  private readonly logLevel: number;
  private readonly pinoLogger: PinoLogger;

  constructor() {
    const level = (process.env.LOG_LEVEL || 'log') as LogLevel;
    this.logLevel = LOG_LEVELS[level] ?? LOG_LEVELS.log;

    // Singleton Pattern for Pino Transport
    if (!LoggerService.pinoInstance) {
      const isProduction = process.env.NODE_ENV === 'production';

      if (isProduction) {
        // Production: JSON output, async write to stdout
        LoggerService.pinoInstance = pino({
          level: PINO_LEVELS[level] || 'info',
          timestamp: pino.stdTimeFunctions.isoTime,
          formatters: {
            level: (label) => ({ level: label.toUpperCase() }),
          },
        });
      } else {
        // Development: Pretty print with colors (sync for better debugging)
        LoggerService.pinoInstance = pino({
          level: PINO_LEVELS[level] || 'info',
          transport: {
            target: 'pino-pretty',
            options: {
              colorize: true,
              translateTime: 'SYS:standard',
              ignore: 'pid,hostname,context', // Ignore redundant context
              messageFormat: '[{context}] {msg}',
            },
          },
        });
      }
    }

    this.pinoLogger = LoggerService.pinoInstance;
  }

  setContext(context: string): this {
    this.context = context;
    return this;
  }

  private shouldLog(level: LogLevel): boolean {
    return LOG_LEVELS[level] <= this.logLevel;
  }

  error(message: any, trace?: string, context?: string): void {
    if (!this.shouldLog('error')) return;
    const ctx = context || this.context || 'Application';
    const cleanMessage = sanitizeLogMessage(message);
    this.pinoLogger.error({ context: ctx, trace }, typeof cleanMessage === 'string' ? cleanMessage : String(cleanMessage));
  }

  warn(message: any, context?: string): void {
    if (!this.shouldLog('warn')) return;
    const ctx = context || this.context || 'Application';
    const cleanMessage = sanitizeLogMessage(message);
    this.pinoLogger.warn({ context: ctx }, typeof cleanMessage === 'string' ? cleanMessage : String(cleanMessage));
  }

  log(message: any, context?: string): void {
    if (!this.shouldLog('log')) return;
    const ctx = context || this.context || 'Application';
    const cleanMessage = sanitizeLogMessage(message);
    this.pinoLogger.info({ context: ctx }, typeof cleanMessage === 'string' ? cleanMessage : String(cleanMessage));
  }

  debug(message: any, context?: string): void {
    if (!this.shouldLog('debug')) return;
    const ctx = context || this.context || 'Application';
    const cleanMessage = sanitizeLogMessage(message);
    this.pinoLogger.debug({ context: ctx }, typeof cleanMessage === 'string' ? cleanMessage : String(cleanMessage));
  }

  verbose(message: any, context?: string): void {
    if (!this.shouldLog('verbose')) return;
    const ctx = context || this.context || 'Application';
    const cleanMessage = sanitizeLogMessage(message);
    this.pinoLogger.trace({ context: ctx }, typeof cleanMessage === 'string' ? cleanMessage : String(cleanMessage));
  }
}
