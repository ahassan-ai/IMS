import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PERMISSIONS_KEY } from '../decorators/permissions.decorator';

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) return true;
    const { user } = context.switchToHttp().getRequest();
    if (!user) throw new ForbiddenException('Authentication required');
    const userPerms: string[] = user.permissions || [];
    for (let i = 0; i < required.length; i += 2) {
      const module = required[i];
      const action = required[i + 1] || 'read';
      if (!userPerms.includes(`${module}:${action}`)) {
        throw new ForbiddenException(`Missing permission: ${module}:${action}`);
      }
    }
    return true;
  }
}
