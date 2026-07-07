import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, from } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CacheService } from '../../modules/cache/cache.service';
import { Request } from 'express';

export const CACHE_KEY_METADATA = 'cache_key';
export const CACHE_TTL_METADATA = 'cache_ttl';

export const Cacheable = (key: string, ttl?: number) => {
  return (target: any, propertyKey: string, descriptor: PropertyDescriptor) => {
    Reflect.defineMetadata(CACHE_KEY_METADATA, key, descriptor.value);
    if (ttl) {
      Reflect.defineMetadata(CACHE_TTL_METADATA, ttl, descriptor.value);
    }
    return descriptor;
  };
};

@Injectable()
export class CacheInterceptor implements NestInterceptor {
  private readonly logger = new Logger(CacheInterceptor.name);

  constructor(
    private readonly cacheService: CacheService,
    private readonly reflector: Reflector,
  ) {}

  async intercept(context: ExecutionContext, next: CallHandler): Promise<Observable<any>> {
    const cacheKey = this.reflector.get<string>(CACHE_KEY_METADATA, context.getHandler());
    if (!cacheKey) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest<Request>();
    const ttl = this.reflector.get<number | undefined>(CACHE_TTL_METADATA, context.getHandler());
    const queryString = JSON.stringify(request.query || {});
    const fullKey = `ims:cache:${cacheKey}:${queryString}`;

    try {
      const cached = await this.cacheService.get<any>(fullKey);
      if (cached !== undefined) {
        return new Observable((observer) => {
          observer.next(cached);
          observer.complete();
        });
      }
    } catch (err) {
      this.logger.warn(`Cache read failed for key ${fullKey}: ${(err as Error).message}`);
    }

    return next.handle().pipe(
      tap({
        next: (data) => {
          if (data !== undefined && data !== null) {
            from(this.cacheService.set(fullKey, data, ttl)).subscribe({
              error: (err) => this.logger.warn(`Cache write failed: ${(err as Error).message}`),
            });
          }
        },
      }),
    );
  }
}
