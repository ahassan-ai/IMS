import { StatusBadge } from '@/components/ui/StatusBadge';

interface AuditStatusBadgeProps {
  status: string;
  className?: string;
}

export function AuditStatusBadge({ status, className }: AuditStatusBadgeProps) {
  return <StatusBadge status={status} type="audit" className={className} />;
}
