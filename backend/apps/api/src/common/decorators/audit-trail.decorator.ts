import { SetMetadata } from '@nestjs/common';

export const AUDIT_TRAIL_KEY = 'auditTrail';

export interface AuditTrailOptions {
  entityType: string;
  action: string;
  idParam?: string;
  bodyFields?: string[];
}

export const AuditTrail = (options: AuditTrailOptions) => SetMetadata(AUDIT_TRAIL_KEY, options);
