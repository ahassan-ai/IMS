import { useTranslation } from 'react-i18next';
import { useLocation } from 'react-router-dom';
import { clsx } from 'clsx';
import { getResolvedMeta } from '@/config/sitemap';
import type { ReactNode } from 'react';

interface PageHeaderProps {
  title?: string;
  subtitle?: string;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export function PageHeader({ title: titleProp, subtitle: subtitleProp, actions, children, className }: PageHeaderProps) {
  const { t } = useTranslation();
  const location = useLocation();
  const meta = getResolvedMeta(location.pathname);

  const resolvedTitle = titleProp ?? meta?.label ?? '';
  const resolvedSubtitle = subtitleProp ?? (meta?.subtitle ? meta.subtitle : undefined);

  const hasSubtitle = resolvedSubtitle && t(resolvedSubtitle, { defaultValue: '' });
  return (
    <div className={clsx('space-y-6', className)}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 truncate">
            {t(resolvedTitle)}
          </h1>
          {hasSubtitle && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5 truncate">
              {t(resolvedSubtitle)}
            </p>
          )}
        </div>
        {actions && (
          <div className="flex items-center gap-2 shrink-0">
            {actions}
          </div>
        )}
      </div>
      {children}
    </div>
  );
}
