import { useState, useMemo, useId, useEffect, useRef, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { useTranslation } from 'react-i18next';
import {
  ChevronUp,
  ChevronDown,
  ChevronsUpDown,
  Search,
  X,
} from 'lucide-react';
import { EmptyState } from './EmptyState';
import { Pagination } from './Pagination';
import { useDebounce } from '@/hooks/useDebounce';

export interface DataColumn<T> {
  key: string;
  header: string;
  render?: (item: T, index: number) => ReactNode;
  sortable?: boolean;
  filterable?: boolean;
  searchable?: boolean;
  width?: string;
  align?: 'left' | 'center' | 'right';
}

interface DataTableProps<T> {
  columns: DataColumn<T>[];
  data: T[];
  keyExtractor: (item: T) => string;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: { label: string; onClick: () => void };
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  onRowClick?: (item: T) => void;
  pagination?: {
    page: number;
    totalPages: number;
    total: number;
    onPageChange: (page: number) => void;
  };
  searchable?: boolean;
  onSearch?: (query: string) => void;
  searchValue?: string;
  filters?: ReactNode;
  toolbar?: ReactNode;
  className?: string;
}

function SkeletonRows({ columns, selectable, rows = 5 }: { columns: DataColumn<any>[]; selectable?: boolean; rows?: number }) {
  return (
    <tbody className="divide-y dark:divide-gray-800">
      {Array.from({ length: rows }).map((_, i) => (
        <tr key={i}>
          {selectable && (
            <td className="px-4 py-3">
              <div className="h-4 w-4 rounded bg-gray-200 dark:bg-gray-700 animate-pulse" />
            </td>
          )}
          {columns.map((col) => (
            <td key={col.key} className="px-4 py-3">
              <div
                className="h-4 rounded bg-gray-200 dark:bg-gray-700 animate-pulse"
                style={{ width: `${Math.max(40, 100 - i * 15)}%` }}
              />
            </td>
          ))}
        </tr>
      ))}
    </tbody>
  );
}

export function DataTable<T>({
  columns,
  data,
  keyExtractor,
  loading,
  emptyTitle,
  emptyDescription,
  emptyAction,
  selectable,
  selectedIds = [],
  onSelectionChange,
  onRowClick,
  pagination,
  searchable,
  onSearch,
  searchValue,
  filters,
  toolbar,
  className,
}: DataTableProps<T>) {
  const { t } = useTranslation();
  const searchId = useId();
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [localSearch, setLocalSearch] = useState('');
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const debouncedSearch = useDebounce(localSearch, 300);
  const prevDebouncedSearch = useRef(debouncedSearch);

  useEffect(() => {
    if (debouncedSearch !== prevDebouncedSearch.current) {
      prevDebouncedSearch.current = debouncedSearch;
      onSearch?.(debouncedSearch);
    }
  }, [debouncedSearch, onSearch]);

  const isControlled = searchValue !== undefined;

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const sortedData = useMemo(() => {
    if (!sortKey) return data;
    return [...data].sort((a, b) => {
      const aVal = (a as Record<string, unknown>)[sortKey];
      const bVal = (b as Record<string, unknown>)[sortKey];
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      const cmp = String(aVal).localeCompare(String(bVal));
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [data, sortKey, sortDir]);

  const handleSearch = (value: string) => {
    setLocalSearch(value);
  };

  const clearSearch = () => {
    setLocalSearch('');
    onSearch?.('');
    searchInputRef.current?.focus();
  };

  const currentSearch = isControlled ? searchValue : localSearch;
  const hasActiveFilters = filters !== undefined;

  return (
    <div className={clsx('space-y-4', className)}>
      {(searchable || toolbar || filters) && (
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3 flex-1">
            {searchable && (
              <div className="relative flex-1 w-full min-w-[200px]">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  id={searchId}
                  name="table-search"
                  type="text"
                  value={currentSearch}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (isControlled) {
                      onSearch?.(val);
                    } else {
                      handleSearch(val);
                    }
                  }}
                  placeholder={t('common.search')}
                  className="w-full pl-10 pr-8 py-2 rounded-lg border border-gray-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 dark:bg-gray-900 dark:border-gray-600 dark:text-gray-100"
                />
                {currentSearch && (
                  <button
                    onClick={clearSearch}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            )}
            {filters && (
              <div className="flex items-center gap-2 flex-wrap">
                {filters}
              </div>
            )}
          </div>
          {toolbar && <div className="flex items-center gap-2 shrink-0">{toolbar}</div>}
        </div>
      )}

      <div className="rounded-lg border dark:border-gray-800">
        {loading && !sortedData.length ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800/50 border-b dark:border-gray-800">
                  {selectable && <th className="px-4 py-3 text-left w-10" />}
                  {columns.map((col) => (
                    <th key={col.key} className="px-4 py-3">
                      <div className="h-3 w-20 rounded bg-gray-200 dark:bg-gray-700 animate-pulse" />
                    </th>
                  ))}
                </tr>
              </thead>
              <SkeletonRows columns={columns} selectable={selectable} />
            </table>
          </div>
        ) : !sortedData.length ? (
          <EmptyState
            title={emptyTitle || (currentSearch || hasActiveFilters ? t('common.noResults') : t('common.noData'))}
            description={emptyDescription}
            action={emptyAction}
          />
        ) : (
          <>
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-800/50 border-b dark:border-gray-800 sticky top-0 z-10">
                    {selectable && (
                      <th className="px-4 py-3 text-left w-10">
                        <input
                          type="checkbox"
                          checked={selectedIds.length === data.length && data.length > 0}
                          onChange={() => {
                            if (selectedIds.length === data.length) {
                              onSelectionChange?.([]);
                            } else {
                              onSelectionChange?.(data.map((item) => keyExtractor(item)));
                            }
                          }}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                      </th>
                    )}
                    {columns.map((col) => (
                      <th
                        key={col.key}
                        className={clsx(
                          'px-4 py-3 text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400',
                          col.sortable !== false && 'cursor-pointer select-none',
                          col.align === 'right' && 'text-right',
                          col.align === 'center' && 'text-center'
                        )}
                        style={{ width: col.width }}
                        onClick={() => {
                          if (col.sortable !== false) handleSort(col.key);
                        }}
                      >
                        <div className="flex items-center gap-1">
                          {col.header}
                          {col.sortable !== false && (
                            <span className="inline-flex">
                              {sortKey === col.key ? (
                                sortDir === 'asc' ? (
                                  <ChevronUp className="h-3 w-3" />
                                ) : (
                                  <ChevronDown className="h-3 w-3" />
                                )
                              ) : (
                                <ChevronsUpDown className="h-3 w-3 opacity-50" />
                              )}
                            </span>
                          )}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y dark:divide-gray-800">
                  {sortedData.map((item, index) => {
                    const id = keyExtractor(item);
                    const isSelected = selectedIds.includes(id);
                    return (
                      <tr
                        key={id}
                        className={clsx(
                          'transition-colors',
                          isSelected && 'bg-primary-50 dark:bg-primary-900/20',
                          onRowClick && 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50'
                        )}
                        onClick={() => onRowClick?.(item)}
                      >
                        {selectable && (
                          <td className="px-4 py-3">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => {
                                const newSelected = isSelected
                                  ? selectedIds.filter((s) => s !== id)
                                  : [...selectedIds, id];
                                onSelectionChange?.(newSelected);
                              }}
                              onClick={(e) => e.stopPropagation()}
                              className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                            />
                          </td>
                        )}
                        {columns.map((col) => (
                          <td
                            key={col.key}
                            className={clsx(
                              'px-4 py-3 text-gray-700 dark:text-gray-300',
                              col.align === 'right' && 'text-right',
                              col.align === 'center' && 'text-center'
                            )}
                          >
                            {col.render
                              ? col.render(item, index)
                              : (item as Record<string, unknown>)[col.key] as ReactNode}
                          </td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="sm:hidden divide-y dark:divide-gray-800">
              {sortedData.map((item, index) => {
                const id = keyExtractor(item);
                const isSelected = selectedIds.includes(id);
                return (
                  <div
                    key={id}
                    className={clsx(
                      'p-4 space-y-3',
                      isSelected && 'bg-primary-50 dark:bg-primary-900/20',
                      onRowClick && 'cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/50'
                    )}
                    onClick={() => onRowClick?.(item)}
                  >
                    <div className="flex items-center justify-between">
                      {selectable && (
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {
                            const newSelected = isSelected
                              ? selectedIds.filter((s) => s !== id)
                              : [...selectedIds, id];
                            onSelectionChange?.(newSelected);
                          }}
                          onClick={(e) => e.stopPropagation()}
                          className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                        />
                      )}
                    </div>
                    {columns.map((col) => (
                      <div key={col.key} className="flex items-start justify-between gap-2">
                        <span className="text-xs font-medium text-gray-500 dark:text-gray-400 shrink-0 w-1/3">
                          {col.header}
                        </span>
                        <span className="text-sm text-gray-900 dark:text-gray-100 text-right break-words max-w-[65%]">
                          {col.render
                            ? col.render(item, index)
                            : (item as Record<string, unknown>)[col.key] as ReactNode}
                        </span>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {pagination && pagination.totalPages > 1 && (
        <Pagination
          currentPage={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          onPageChange={pagination.onPageChange}
        />
      )}
    </div>
  );
}
