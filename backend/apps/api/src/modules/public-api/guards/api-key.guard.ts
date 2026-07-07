import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, HttpException, HttpStatus } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ApiKey } from '../entities/api-key.entity';
import { IS_PUBLIC_API_KEY } from '../public-api.decorator';

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

@Injectable()
export class ApiKeyGuard implements CanActivate {
  private readonly rateLimitMap = new Map<string, RateLimitEntry>();

  constructor(
    @InjectRepository(ApiKey)
    private apiKeyRepository: Repository<ApiKey>,
    private reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublicApi = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_API_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!isPublicApi) return true;

    const request = context.switchToHttp().getRequest();
    const apiKeyValue = request.headers['x-api-key'];

    if (!apiKeyValue) {
      throw new UnauthorizedException('X-API-Key header is required');
    }

    const apiKey = await this.apiKeyRepository.findOne({
      where: { key: apiKeyValue, isActive: true },
    });

    if (!apiKey) {
      throw new UnauthorizedException('Invalid or inactive API key');
    }

    if (apiKey.expiresAt && new Date(apiKey.expiresAt) < new Date()) {
      throw new UnauthorizedException('API key has expired');
    }

    const ip = request.ip;
    if (apiKey.allowedIpAddresses?.length && !apiKey.allowedIpAddresses.includes(ip)) {
      throw new UnauthorizedException('IP address not allowed');
    }

    const limit = apiKey.rateLimitPerMinute ?? 100;
    const now = Date.now();
    const entry = this.rateLimitMap.get(apiKey.id);

    if (!entry || now > entry.resetAt) {
      this.rateLimitMap.set(apiKey.id, { count: 1, resetAt: now + 60000 });
    } else if (entry.count >= limit) {
      const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
      throw new HttpException(
        `Rate limit exceeded. Try again in ${retryAfter} seconds`,
        HttpStatus.TOO_MANY_REQUESTS,
      );
    } else {
      entry.count++;
    }

    apiKey.lastUsedAt = new Date();
    await this.apiKeyRepository.save(apiKey);

    request.apiKey = apiKey;
    request.apiKeyId = apiKey.id;
    return true;
  }
}
