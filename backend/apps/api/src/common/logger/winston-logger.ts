import { LoggerService, Injectable } from '@nestjs/common';
import winston from 'winston';

const isProduction = process.env.NODE_ENV === 'production';

const devFormat = winston.format.printf(({ timestamp, level, message, context, stack, ...meta }) => {
  const ctx = context ? `[${context}]` : '';
  const stackTrace = stack ? `\n${stack}` : '';
  const extra = Object.keys(meta).length ? ` ${JSON.stringify(meta)}` : '';
  return `${timestamp} ${level.padEnd(7)} ${ctx} ${message}${extra}${stackTrace}`;
});

const logFormat = isProduction
  ? winston.format.combine(
      winston.format.timestamp(),
      winston.format.errors({ stack: true }),
      winston.format.json(),
    )
  : winston.format.combine(
      winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
      winston.format.colorize(),
      winston.format.errors({ stack: true }),
      devFormat,
    );

@Injectable()
export class WinstonLogger implements LoggerService {
  private logger: winston.Logger;

  constructor(context?: string) {
    this.logger = winston.createLogger({
      level: process.env.LOG_LEVEL || (isProduction ? 'info' : 'debug'),
      format: logFormat,
      defaultMeta: { context: context || 'Application' },
      transports: [
        new winston.transports.Console(),
        ...(isProduction
          ? [
              new winston.transports.File({ filename: 'logs/error.log', level: 'error', maxsize: 10 * 1024 * 1024, maxFiles: 5 }),
              new winston.transports.File({ filename: 'logs/combined.log', maxsize: 10 * 1024 * 1024, maxFiles: 10 }),
            ]
          : []),
      ],
    });
  }

  log(message: string, ...optionalParams: unknown[]) {
    this.logger.info(message, this.parseParams(optionalParams));
  }

  error(message: string, ...optionalParams: unknown[]) {
    this.logger.error(message, this.parseParams(optionalParams));
  }

  warn(message: string, ...optionalParams: unknown[]) {
    this.logger.warn(message, this.parseParams(optionalParams));
  }

  debug(message: string, ...optionalParams: unknown[]) {
    this.logger.debug(message, this.parseParams(optionalParams));
  }

  verbose(message: string, ...optionalParams: unknown[]) {
    this.logger.verbose(message, this.parseParams(optionalParams));
  }

  private parseParams(params: unknown[]): Record<string, unknown> {
    if (params.length === 0) return {};
    if (params.length === 1 && typeof params[0] === 'object' && params[0] !== null) {
      const obj = params[0] as Record<string, unknown>;
      if (typeof obj.stack === 'string') return { stack: obj.stack };
      if (typeof obj.context === 'string') return { context: obj.context };
      return obj;
    }
    if (params.length >= 2 && typeof params[1] === 'string') {
      return { context: params[1], extra: params[0] };
    }
    return { extra: params };
  }
}
