import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Request } from 'express';
import { SKIP_ENVELOPE_KEY } from '../decorators/skip-envelope.decorator';

export interface ResponseEnvelope<T = unknown> {
  success: boolean;
  data: T | null;
  message: string;
  meta: {
    timestamp: string;
    requestId: string;
    page?: number;
    pageSize?: number;
    total?: number;
  };
}

@Injectable()
export class ResponseEnvelopeInterceptor<T>
  implements NestInterceptor<T, ResponseEnvelope<T>>
{
  constructor(private readonly reflector: Reflector) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ResponseEnvelope<T>> {
    const skipEnvelope =
      this.reflector.getAllAndOverride<boolean>(SKIP_ENVELOPE_KEY, [
        context.getHandler(),
        context.getClass(),
      ]);

    if (skipEnvelope) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest<Request>();

    return next.handle().pipe(
      map((data) => {
        if (data === null || data === undefined) {
          return {
            success: true,
            data: null,
            message: 'OK',
            meta: { timestamp: new Date().toISOString(), requestId: (request as any).correlationId || '' },
          };
        }

        if (Array.isArray(data)) {
          return {
            success: true,
            data: data as T,
            message: 'OK',
            meta: {
              timestamp: new Date().toISOString(),
              requestId: (request as any).correlationId || '',
              total: data.length,
            },
          };
        }

        if (typeof data === 'object' && 'meta' in data && 'data' in data) {
          const paginated = data as any;
          return {
            success: true,
            data: paginated.data,
            message: paginated.message || 'OK',
            meta: {
              timestamp: new Date().toISOString(),
              requestId: (request as any).correlationId || '',
              ...paginated.meta,
            },
          };
        }

        return {
          success: true,
          data: data as T,
          message: 'OK',
          meta: { timestamp: new Date().toISOString(), requestId: (request as any).correlationId || '' },
        };
      }),
    );
  }
}
