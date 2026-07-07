import { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronRight, ChevronLeft, Home } from 'lucide-react';
import { useUIStore } from '@/stores/uiStore';
import { getResolvedMeta } from '@/config/sitemap';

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

  interface Crumb {
    label: string;
    path?: string;
  }

  const crumbs = useMemo(() => {
    const segments = location.pathname.split('/').filter(Boolean);
    const paths: Crumb[] = [];

    segments.forEach((segment, idx) => {
      if (UUID_REGEX.test(segment)) return;

      const segmentPath = '/' + segments.slice(0, idx + 1).join('/');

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

      const meta = getResolvedMeta(segmentPath);

      if (meta?.parent) {
        const parentPath = meta.parent.path;
        const alreadyHasParent = paths.some((p) => p.path === parentPath);
        if (!alreadyHasParent) {
          paths.push({
            label: t(meta.parent.label),
            path: parentPath,
          });
        }
      }

      const labelKey = meta?.label;
      paths.push({
        label: labelKey ? t(labelKey) : segment.replace(/-/g, ' '),
        path: ROUTE_OVERRIDE[segment] || segmentPath,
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
        <div key={index} className="flex items-center gap-1">
          <ChevronIcon className="h-4 w-4 text-gray-400" />
          {index === crumbs.length - 1 ? (
            <span className="text-gray-900 dark:text-gray-100 font-medium capitalize">
              {crumb.label}
            </span>
          ) : crumb.path ? (
            <Link
              to={crumb.path}
              className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 capitalize"
            >
              {crumb.label}
            </Link>
          ) : (
            <span className="text-gray-500 capitalize">
              {crumb.label}
            </span>
          )}
        </div>
      ))}
    </nav>
  );
}
