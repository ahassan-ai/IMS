import { clsx } from 'clsx';
import { useTranslation } from 'react-i18next';
import { Badge } from './Badge';

interface StatusBadgeProps {
  status: string;
  type: 'audit' | 'finding' | 'ncr' | 'capa' | 'document' | 'risk' | 'review' | 'auditor';
  className?: string;
}

const statusColors: Record<string, Record<string, string>> = {
  audit: {
    planned: 'info',
    in_progress: 'warning',
    completed: 'success',
    overdue: 'danger',
    cancelled: 'default',
    draft: 'default',
    approved: 'info',
    on_hold: 'warning',
  },
  finding: {
    open: 'danger',
    under_review: 'warning',
    accepted: 'info',
    rejected: 'default',
    closed: 'success',
  },
  ncr: {
    issued: 'danger',
    acknowledged: 'warning',
    under_investigation: 'purple',
    action_planned: 'info',
    implemented: 'warning',
    verified: 'info',
    closed: 'success',
    rejected: 'default',
  },
  capa: {
    draft: 'default',
    submitted: 'info',
    approved: 'info',
    in_progress: 'warning',
    implemented: 'warning',
    under_effectiveness: 'purple',
    effective: 'success',
    not_effective: 'danger',
    closed: 'success',
  },
  document: {
    draft: 'default',
    under_review: 'warning',
    approved: 'info',
    published: 'success',
    obsolete: 'default',
  },
  risk: {
    open: 'danger',
    identified: 'danger',
    assessed: 'warning',
    mitigated: 'info',
    monitored: 'purple',
    closed: 'success',
  },
  review: {
    draft: 'default',
    in_progress: 'warning',
    completed: 'success',
  },
  auditor: {
    active: 'success',
    inactive: 'default',
    on_leave: 'warning',
  },
};

function snakeToCamel(str: string): string {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
}

const statusSection: Record<string, string> = {
  review: 'managementReview',
};

const flatStatusTypes = ['document', 'auditor', 'managementReview'];

export function StatusBadge({ status, type, className }: StatusBadgeProps) {
  const { t } = useTranslation();

  const colorMap = statusColors[type] || {};
  const variant = (colorMap[status] || 'default') as
    | 'default'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | 'purple';

  const section = statusSection[type] || type;
  const key = flatStatusTypes.includes(section)
    ? `${section}.${snakeToCamel(status)}`
    : `${section}.status.${snakeToCamel(status)}`;

  const label = t(key, {
    defaultValue: status.replace(/_/g, ' '),
  });

  return (
    <Badge variant={variant} className={clsx('capitalize', className)}>
      {label}
    </Badge>
  );
}
