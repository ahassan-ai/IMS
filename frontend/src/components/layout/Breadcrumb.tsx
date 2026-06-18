import { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight, ChevronLeft, Home } from 'lucide-react';
import { clsx } from 'clsx';
import { useUIStore } from '@/stores/uiStore';

const routeLabels: Record<string, string> = {
  dashboard: 'nav.dashboard',
  'audit-programs': 'nav.auditPrograms',
  schedule: 'auditProgram.scheduleView',
  matrix: 'auditProgram.matrixView',
  audits: 'nav.audits',
  'audit-planning': 'nav.auditPlanning',
  checklists: 'nav.checklists',
  findings: 'nav.findings',
  ncrs: 'nav.ncrs',
  capa: 'nav.capa',
  auditors: 'nav.auditors',
  documents: 'nav.documents',
  risks: 'nav.risks',
  opportunities: 'nav.opportunities',
  'compliance-obligations': 'nav.complianceObligations',
  'risk-matrix': 'nav.riskMatrix',
  'management-review': 'nav.managementReview',
  reports: 'nav.reports',
  'ai-assistant': 'nav.aiAssistant',
  settings: 'nav.settings',
  profile: 'nav.profile',
  new: 'common.create',
  edit: 'common.edit',
  plan: 'auditPlanning.auditPlan',
  agenda: 'auditPlanning.agendaBuilder',
  'opening-meeting': 'auditPlanning.openingMeeting',
  'closing-meeting': 'auditPlanning.closingMeeting',
  execute: 'checklist.executeChecklist',
  responses: 'checklist.responses',
  versions: 'document.versionHistory',
  preview: 'reports.previewReport',
  departments: 'nav.departments',
  sites: 'nav.sites',
  'iso-standards': 'nav.isoStandards',
  clauses: 'isoStandard.clauses',
  projects: 'nav.projects',
};

const UUID_REGEX = /^[0-9a-f]{8}(-?[0-9a-f]{4}){3}-?[0-9a-f]{12}$/i;
const ENTITY_ROUTE_PREFIX: Record<string, string> = {
  AUD: '/audits',
  NCR: '/ncrs',
  CAPA: '/capa',
  FND: '/findings',
};
const ENTITY_CODE_REGEX = /^([A-Z]{3,4})-(\d{4}-\d{3,})$/;
const ROUTE_OVERRIDE: Record<string, string> = {
  'audit-planning': '/audits',
};

export function Breadcrumb() {
  const { t } = useTranslation();
  const location = useLocation();
  const direction = useUIStore((s) => s.direction);
  const ChevronIcon = direction === 'rtl' ? ChevronLeft : ChevronRight;

  const crumbs = useMemo(() => {
    const segments = location.pathname.split('/').filter(Boolean);
    const paths: { label: string; path: string }[] = [];

    segments.forEach((segment, idx) => {
      if (UUID_REGEX.test(segment)) return;

      const entityMatch = segment.match(ENTITY_CODE_REGEX);
      if (entityMatch) {
        const prefix = entityMatch[1];
        const entityPath = ENTITY_ROUTE_PREFIX[prefix];
        if (entityPath) {
          paths.push({
            label: segment.replace(/-/g, ' '),
            path: `${entityPath}/${segment}`,
          });
        }
        return;
      }

      const labelKey = routeLabels[segment] || segment;
      paths.push({
        label: t(labelKey, { defaultValue: segment.replace(/-/g, ' ') }),
        path: ROUTE_OVERRIDE[segment] || '/' + segments.slice(0, idx + 1).join('/'),
      });
    });

    return paths;
  }, [location.pathname, t]);

  if (crumbs.length === 0) return null;

  return (
    <nav className="flex items-center gap-1 text-sm" aria-label="Breadcrumb">
      <Link
        to="/dashboard"
        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
      >
        <Home className="h-4 w-4" />
      </Link>
      {crumbs.map((crumb, index) => (
        <div key={crumb.path} className="flex items-center gap-1">
          <ChevronIcon className="h-4 w-4 text-gray-400" />
          {index === crumbs.length - 1 ? (
            <span className="text-gray-900 dark:text-gray-100 font-medium capitalize">
              {crumb.label}
            </span>
          ) : (
            <Link
              to={crumb.path}
              className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 capitalize"
            >
              {crumb.label}
            </Link>
          )}
        </div>
      ))}
    </nav>
  );
}
