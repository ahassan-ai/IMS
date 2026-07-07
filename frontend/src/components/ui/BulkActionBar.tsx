import { useTranslation } from 'react-i18next';
import { clsx } from 'clsx';
import { Trash2, Copy, X } from 'lucide-react';

import type { ReactNode } from 'react';

interface BulkActionBarProps {
  selectedCount: number;
  onDelete: () => void;
  onDuplicate: () => void;
  onClear: () => void;
  loading?: boolean;
  className?: string;
  children?: ReactNode;
}

export function BulkActionBar({
  selectedCount,
  onDelete,
  onDuplicate,
  onClear,
  loading,
  className,
  children,
}: BulkActionBarProps) {
  const { t } = useTranslation();

  if (selectedCount === 0) return null;

  return (
    <div
      className={clsx(
        'fixed bottom-0 left-0 right-0 z-40 flex items-center justify-center p-4 pointer-events-none',
        className
      )}
    >
      <div className="flex items-center gap-4 bg-white dark:bg-gray-900 border dark:border-gray-700 rounded-xl shadow-2xl px-6 py-4 pointer-events-auto animate-slide-up">
        <span className="text-sm font-medium text-gray-700 dark:text-gray-300 whitespace-nowrap">
          {t('common.selectedCount', { count: selectedCount })}
        </span>
        <div className="flex items-center gap-2">
          {children}
          <button
            onClick={onDuplicate}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800 transition-colors disabled:opacity-50"
          >
            <Copy className="h-4 w-4" />
            {t('common.duplicate')}
          </button>
          <button
            onClick={onDelete}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg bg-critical-600 text-white hover:bg-critical-700 dark:bg-critical-500 dark:hover:bg-critical-600 transition-colors disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />
            {t('common.delete')}
          </button>
          <button
            onClick={onClear}
            className="p-2 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 dark:hover:text-gray-300 dark:hover:bg-gray-800 transition-colors"
            title={t('common.clearSelection')}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
