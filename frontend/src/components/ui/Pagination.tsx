import { useState, useCallback, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import { Button } from './Button';
import { clsx } from 'clsx';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  total: number;
  pageSize?: number;
  pageSizeOptions?: number[];
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  className?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  total,
  pageSize = 10,
  pageSizeOptions = [10, 25, 50, 100],
  onPageChange,
  onPageSizeChange,
  className,
}: PaginationProps) {
  const { t, i18n } = useTranslation();
  const direction = typeof i18n.dir === 'function' ? i18n.dir() : 'ltr';
  const PrevIcon = direction === 'rtl' ? ChevronRightIcon : ChevronLeftIcon;
  const NextIcon = direction === 'rtl' ? ChevronLeftIcon : ChevronRightIcon;
  const [goToValue, setGoToValue] = useState('');
  const goToRef = useRef<HTMLInputElement>(null);
  const [pageSizeOpen, setPageSizeOpen] = useState(false);
  const pageSizeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (pageSizeRef.current && !pageSizeRef.current.contains(e.target as Node)) {
        setPageSizeOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleGoToPage = useCallback(() => {
    const page = parseInt(goToValue, 10);
    if (page >= 1 && page <= totalPages) {
      onPageChange(page);
    }
    setGoToValue('');
    goToRef.current?.blur();
  }, [goToValue, totalPages, onPageChange]);

  const handleGoToKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleGoToPage();
    }
    if (e.key === 'Escape') {
      setGoToValue('');
      goToRef.current?.blur();
    }
  }, [handleGoToPage]);

  const pages: (number | 'ellipsis')[] = [];
  const delta = 2;
  const left = Math.max(2, currentPage - delta);
  const right = Math.min(totalPages - 1, currentPage + delta);

  pages.push(1);
  if (left > 2) pages.push('ellipsis');
  for (let i = left; i <= right; i++) pages.push(i);
  if (right < totalPages - 1) pages.push('ellipsis');
  if (totalPages > 1) pages.push(totalPages);

  const startItem = total === 0 ? 0 : ((currentPage - 1) * pageSize) + 1;
  const endItem = Math.min(currentPage * pageSize, total);

  return (
    <div
      className={clsx(
        'flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3',
        className
      )}
    >
      <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400">
        <p>
          {t('common.showing')}{' '}
          {totalPages <= 1 ? (
            <span className="font-medium text-gray-700 dark:text-gray-300">{total}</span>
          ) : (
            <span className="font-medium text-gray-700 dark:text-gray-300">{startItem}–{endItem}</span>
          )}{' '}
          {t('common.of')}{' '}
          <span className="font-medium text-gray-700 dark:text-gray-300">{total}</span>{' '}
          {t('common.items')}
          {totalPages > 1 && (
            <span className="ml-1.5">
              &mdash; {t('common.page')} <span className="font-medium text-gray-700 dark:text-gray-300">{currentPage}</span> / {totalPages}
            </span>
          )}
        </p>
        {onPageSizeChange && (
          <div ref={pageSizeRef} className="relative">
            <button
              onClick={() => setPageSizeOpen(!pageSizeOpen)}
              className="flex items-center gap-1 rounded-md border border-gray-300 dark:border-gray-600 px-2 py-1 text-xs hover:bg-gray-50 dark:hover:bg-gray-800"
            >
              {pageSize} / {t('common.page')}
            </button>
            {pageSizeOpen && (
              <div className="absolute bottom-full sm:bottom-auto sm:top-full left-0 mb-1 sm:mt-1 z-50 min-w-[6rem] rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-lg">
                {pageSizeOptions.map((size) => (
                  <button
                    key={size}
                    onClick={() => { onPageSizeChange(size); setPageSizeOpen(false); }}
                    className={clsx(
                      'block w-full px-3 py-1.5 text-left text-xs hover:bg-gray-50 dark:hover:bg-gray-800',
                      size === pageSize && 'font-medium text-primary-600 dark:text-primary-400'
                    )}
                  >
                    {size}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      <div className="flex items-center gap-1">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          icon={<PrevIcon className="h-4 w-4" />}
        >
          {t('common.previous')}
        </Button>
        <div className="hidden sm:flex items-center gap-1">
          {pages.map((page, idx) =>
            page === 'ellipsis' ? (
              <span key={`ellipsis-${idx}`} className="px-2 text-gray-400 select-none">
                ...
              </span>
            ) : (
              <button
                key={page}
                onClick={() => onPageChange(page)}
                className={clsx(
                  'min-w-[2rem] h-8 rounded-md text-sm font-medium transition-colors',
                  page === currentPage
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'text-gray-600 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800'
                )}
                aria-label={t('common.goToPage', { page })}
              >
                {page}
              </button>
            )
          )}
        </div>
        {totalPages > 1 && (
          <div className="hidden sm:flex items-center gap-1 ml-2">
            <span className="text-xs text-gray-400">{t('common.goTo')}</span>
            <input
              ref={goToRef}
              type="text"
              value={goToValue}
              onChange={(e) => setGoToValue(e.target.value.replace(/[^0-9]/g, ''))}
              onKeyDown={handleGoToKeyDown}
              placeholder=""
              className="w-10 h-8 rounded-md border border-gray-300 dark:border-gray-600 bg-transparent text-center text-xs focus:outline-none focus:ring-1 focus:ring-primary-500"
            />
          </div>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages || totalPages === 0}
          icon={<NextIcon className="h-4 w-4" />}
          className="flex-row-reverse"
        >
          {t('common.next')}
        </Button>
      </div>
    </div>
  );
}
