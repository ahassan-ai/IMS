import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { CsrfService } from './csrf.service';

@Injectable()
export class CsrfGuard implements CanActivate {
  constructor(
    private readonly csrfService: CsrfService,
    private readonly reflector: Reflector,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const skipCsrf = this.reflector.getAllAndOverride<boolean>('skip-csrf', [
      context.getHandler(),
      context.getClass(),
    ]);
    if (skipCsrf) return true;

    const request = context.switchToHttp().getRequest<Request>();

    if (request.method === 'GET' || request.method === 'HEAD' || request.method === 'OPTIONS') {
      return true;
    }

    const userId = (request as any).user?.sub as string | undefined;
    if (!userId) {
      return true;
    }

    const headerToken = request.headers['x-csrf-token'] as string | undefined;
    const cookieToken = request.cookies?.['csrf-token'] as string | undefined;
    const sessionId = cookieToken;

    if (!this.csrfService.validateToken(headerToken || cookieToken || '', userId, sessionId || '')) {
      throw new ForbiddenException('Invalid CSRF token');
    }

    return true;
  }
}
