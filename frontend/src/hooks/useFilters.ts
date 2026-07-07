import { useState, useCallback, useMemo } from 'react';

interface UseFiltersOptions {
  initialFilters?: Record<string, string>;
  resetPageOnChange?: boolean;
}

interface UseFiltersReturn {
  filters: Record<string, string>;
  setFilter: (key: string, value: string) => void;
  clearFilters: () => void;
  clearFilter: (key: string) => void;
  hasActiveFilters: boolean;
  activeFilterCount: number;
  queryString: string;
  setFilters: React.Dispatch<React.SetStateAction<Record<string, string>>>;
}

export function useFilters(
  options: UseFiltersOptions = {},
): UseFiltersReturn {
  const { initialFilters = {}, resetPageOnChange: _resetPageOnChange = true } = options;
  const [filters, setFilters] = useState<Record<string, string>>(initialFilters);

  const setFilter = useCallback(
    (key: string, value: string) => {
      setFilters((prev) => {
        if (prev[key] === value) return prev;
        const next = { ...prev, [key]: value };
        if (!value) delete next[key];
        return next;
      });
    },
    [],
  );

  const clearFilters = useCallback(() => {
    setFilters({});
  }, []);

  const clearFilter = useCallback((key: string) => {
    setFilters((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }, []);

  const hasActiveFilters = useMemo(
    () => Object.values(filters).some((v) => v !== ''),
    [filters],
  );

  const activeFilterCount = useMemo(
    () => Object.values(filters).filter((v) => v !== '').length,
    [filters],
  );

  const queryString = useMemo(() => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value) params.set(key, value);
    }
    return params.toString();
  }, [filters]);

  return {
    filters,
    setFilter,
    clearFilters,
    clearFilter,
    hasActiveFilters,
    activeFilterCount,
    queryString,
    setFilters,
  };
}
