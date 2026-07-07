import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable, tap } from 'rxjs';
import { AuditTrailService } from '../../modules/audit-trail/audit-trail.service';
import { AUDIT_TRAIL_KEY, AuditTrailOptions } from '../decorators/audit-trail.decorator';

@Injectable()
export class AuditTrailInterceptor implements NestInterceptor {
  constructor(
    private reflector: Reflector,
    private auditTrailService: AuditTrailService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const options = this.reflector.getAllAndOverride<AuditTrailOptions>(AUDIT_TRAIL_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!options) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    return next.handle().pipe(
      tap(() => {
        const entityId = options.idParam
          ? request.params[options.idParam]
          : request.params.id;

        if (!entityId) return;

        const changes: Record<string, unknown> = {};
        if (options.bodyFields?.length && request.body) {
          for (const field of options.bodyFields) {
            if (request.body[field] !== undefined) {
              changes[field] = request.body[field];
            }
          }
        }

        this.auditTrailService.log({
          entityType: options.entityType,
          entityId,
          action: options.action,
          changes: Object.keys(changes).length > 0 ? changes : undefined,
          userId: user?.id,
          userDisplayName: user ? `${user.firstName} ${user.lastName}`.trim() || user.email : undefined,
          ipAddress: request.ip,
        });
      }),
    );
  }
}
