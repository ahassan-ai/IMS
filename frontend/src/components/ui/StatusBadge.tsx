import { clsx } from 'clsx';
import { useTranslation } from 'react-i18next';
import { Badge } from './Badge';

interface StatusBadgeProps {
  status: string;
  type: 'audit' | 'audit_program' | 'finding' | 'ncr' | 'capa' | 'document' | 'risk' | 'review' | 'auditor' | 'certificate' | 'knowledge' | 'approval_matrix' | 'project' | 'iso_standard' | 'user' | 'role' | 'department' | 'site' | 'organization' | 'supplier' | 'survey' | 'asset' | 'meeting' | 'suggestion' | 'training' | 'ohs-hazard' | 'ohs-incident';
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
  audit_program: {
    draft: 'default',
    active: 'success',
    completed: 'info',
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
  certificate: {
    active: 'success',
    expired: 'default',
    suspended: 'warning',
    withdrawn: 'danger',
  },
  knowledge: {
    draft: 'default',
    published: 'success',
    archived: 'default',
  },
  approval_matrix: {
    draft: 'default',
    active: 'success',
  },
  project: {
    active: 'success',
    inactive: 'default',
    on_hold: 'warning',
    completed: 'info',
    cancelled: 'danger',
  },
  iso_standard: {
    draft: 'default',
    published: 'info',
    active: 'success',
    archived: 'default',
    obsolete: 'danger',
  },
  user: {
    active: 'success',
    inactive: 'default',
  },
  role: {
    active: 'success',
    inactive: 'default',
  },
  department: {
    active: 'success',
    inactive: 'default',
  },
  site: {
    active: 'success',
    inactive: 'default',
  },
  organization: {
    active: 'success',
    inactive: 'default',
  },
  supplier: {
    pending: 'warning',
    approved: 'success',
    suspended: 'danger',
    blacklisted: 'default',
  },
  survey: {
    draft: 'default',
    active: 'success',
    closed: 'info',
    archived: 'default',
  },
  asset: {
    active: 'success',
    inactive: 'default',
    under_maintenance: 'warning',
    retired: 'default',
    lost: 'danger',
  },
  meeting: {
    scheduled: 'info',
    in_progress: 'warning',
    completed: 'success',
    cancelled: 'default',
  },
  suggestion: {
    submitted: 'info',
    under_review: 'warning',
    approved: 'success',
    rejected: 'default',
    implemented: 'purple',
  },
  training: {
    draft: 'default',
    active: 'success',
    completed: 'info',
    cancelled: 'default',
    planned: 'info',
    in_progress: 'warning',
    enrolled: 'info',
    dropped: 'default',
  },
  'ohs-hazard': {
    identified: 'warning',
    assessed: 'info',
    controlled: 'success',
    monitoring: 'purple',
    closed: 'default',
  },
  'ohs-incident': {
    reported: 'danger',
    investigating: 'warning',
    action_taken: 'info',
    closed: 'success',
    open: 'info',
  },
};

function snakeToCamel(str: string): string {
  return str.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
}

const statusSection: Record<string, string> = {
  review: 'managementReview',
  audit_program: 'auditProgram',
  approval_matrix: 'approvalMatrix',
  iso_standard: 'isoStandard',
};

const flatStatusTypes = ['document', 'auditor', 'managementReview', 'auditProgram'];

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
