import { useState, useMemo, useCallback, useEffect, useRef } from 'react';

interface UsePaginationProps<T> {
  data: T[];
  pageSize?: number;
  initialPage?: number;
}

interface UsePaginationReturn<T> {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  paginatedData: T[];
  totalItems: number;
  setPage: (page: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  setPageSize: (size: number) => void;
  hasNext: boolean;
  hasPrev: boolean;
}

export function usePagination<T>({
  data,
  pageSize = 10,
  initialPage = 1,
}: UsePaginationProps<T>): UsePaginationReturn<T> {
  const [currentPage, setCurrentPage] = useState(initialPage);
  const [currentPageSize, setCurrentPageSize] = useState(pageSize);
  const prevDataLength = useRef(data.length);

  useEffect(() => {
    if (data.length !== prevDataLength.current) {
      setCurrentPage(1);
      prevDataLength.current = data.length;
    }
  }, [data.length]);

  useEffect(() => {
    const maxPage = Math.max(1, Math.ceil(data.length / currentPageSize));
    if (currentPage > maxPage) {
      setCurrentPage(maxPage);
    }
  }, [data.length, currentPageSize, currentPage]);

  const totalItems = data.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / currentPageSize));

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * currentPageSize;
    return data.slice(start, start + currentPageSize);
  }, [data, currentPage, currentPageSize]);

  const setPage = useCallback(
    (page: number) => {
      setCurrentPage(Math.max(1, Math.min(page, totalPages)));
    },
    [totalPages]
  );

  const nextPage = useCallback(() => {
    if (currentPage < totalPages) {
      setCurrentPage((p) => p + 1);
    }
  }, [currentPage, totalPages]);

  const prevPage = useCallback(() => {
    if (currentPage > 1) {
      setCurrentPage((p) => p - 1);
    }
  }, [currentPage]);

  const hasNext = currentPage < totalPages;
  const hasPrev = currentPage > 1;

  return {
    currentPage,
    totalPages,
    pageSize: currentPageSize,
    paginatedData,
    totalItems,
    setPage,
    nextPage,
    prevPage,
    setPageSize: setCurrentPageSize,
    hasNext,
    hasPrev,
  };
}