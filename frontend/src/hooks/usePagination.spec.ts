import { renderHook, act } from '@testing-library/react';
import { usePagination } from './usePagination';

const data = Array.from({ length: 25 }, (_, i) => ({ id: i + 1, name: `Item ${i + 1}` }));

describe('usePagination', () => {
  it('should return first page by default', () => {
    const { result } = renderHook(() => usePagination({ data, pageSize: 10 }));
    expect(result.current.currentPage).toBe(1);
    expect(result.current.paginatedData).toHaveLength(10);
    expect(result.current.paginatedData[0].id).toBe(1);
  });

  it('should navigate to next page', () => {
    const { result } = renderHook(() => usePagination({ data, pageSize: 10 }));
    act(() => result.current.nextPage());
    expect(result.current.currentPage).toBe(2);
    expect(result.current.paginatedData[0].id).toBe(11);
  });

  it('should navigate to previous page', () => {
    const { result } = renderHook(() => usePagination({ data, pageSize: 10 }));
    act(() => result.current.setPage(3));
    act(() => result.current.prevPage());
    expect(result.current.currentPage).toBe(2);
  });

  it('should set specific page', () => {
    const { result } = renderHook(() => usePagination({ data, pageSize: 10 }));
    act(() => result.current.setPage(3));
    expect(result.current.currentPage).toBe(3);
    expect(result.current.paginatedData[0].id).toBe(21);
  });

  it('should clamp page to valid range', () => {
    const { result } = renderHook(() => usePagination({ data, pageSize: 10 }));
    act(() => result.current.setPage(100));
    expect(result.current.currentPage).toBe(3);
  });

  it('should not go below page 1', () => {
    const { result } = renderHook(() => usePagination({ data, pageSize: 10 }));
    act(() => result.current.prevPage());
    expect(result.current.currentPage).toBe(1);
  });

  it('should not go beyond last page', () => {
    const { result } = renderHook(() => usePagination({ data, pageSize: 10 }));
    act(() => result.current.setPage(3));
    act(() => result.current.nextPage());
    expect(result.current.currentPage).toBe(3);
  });

  it('should update page size', () => {
    const { result } = renderHook(() => usePagination({ data, pageSize: 10 }));
    act(() => result.current.setPageSize(25));
    expect(result.current.pageSize).toBe(25);
    expect(result.current.totalPages).toBe(1);
  });

  it('should reset to page 1 when data changes', () => {
    const { result, rerender } = renderHook(
      ({ items }) => usePagination({ data: items, pageSize: 10 }),
      { initialProps: { items: data } },
    );
    act(() => result.current.setPage(2));
    rerender({ items: data.slice(0, 5) });
    expect(result.current.currentPage).toBe(1);
  });

  it('should show hasNext and hasPrev flags', () => {
    const { result } = renderHook(() => usePagination({ data, pageSize: 10 }));
    expect(result.current.hasNext).toBe(true);
    expect(result.current.hasPrev).toBe(false);
    act(() => result.current.setPage(2));
    expect(result.current.hasNext).toBe(true);
    expect(result.current.hasPrev).toBe(true);
    act(() => result.current.setPage(3));
    expect(result.current.hasNext).toBe(false);
    expect(result.current.hasPrev).toBe(true);
  });

  it('should handle empty data', () => {
    const { result } = renderHook(() => usePagination({ data: [], pageSize: 10 }));
    expect(result.current.totalPages).toBe(1);
    expect(result.current.paginatedData).toHaveLength(0);
    expect(result.current.hasNext).toBe(false);
    expect(result.current.hasPrev).toBe(false);
  });

  it('should handle pageSize smaller than data', () => {
    const { result } = renderHook(() => usePagination({ data, pageSize: 100 }));
    expect(result.current.totalPages).toBe(1);
    expect(result.current.paginatedData).toHaveLength(25);
  });
});
