import { renderHook, act } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { useFilters } from './useFilters';

describe('useFilters', () => {
  it('should initialize with empty filters', () => {
    const { result } = renderHook(() => useFilters());
    expect(result.current.filters).toEqual({});
    expect(result.current.hasActiveFilters).toBe(false);
    expect(result.current.activeFilterCount).toBe(0);
  });

  it('should initialize with initial filters', () => {
    const { result } = renderHook(() => useFilters({ initialFilters: { status: 'open' } }));
    expect(result.current.filters).toEqual({ status: 'open' });
    expect(result.current.hasActiveFilters).toBe(true);
    expect(result.current.activeFilterCount).toBe(1);
  });

  it('should set a filter', () => {
    const { result } = renderHook(() => useFilters());
    act(() => result.current.setFilter('status', 'closed'));
    expect(result.current.filters).toEqual({ status: 'closed' });
    expect(result.current.hasActiveFilters).toBe(true);
  });

  it('should not update if value is the same', () => {
    const { result } = renderHook(() => useFilters({ initialFilters: { status: 'open' } }));
    act(() => result.current.setFilter('status', 'open'));
    expect(result.current.filters).toEqual({ status: 'open' });
  });

  it('should remove filter when setting empty string', () => {
    const { result } = renderHook(() => useFilters({ initialFilters: { status: 'open' } }));
    act(() => result.current.setFilter('status', ''));
    expect(result.current.filters).toEqual({});
    expect(result.current.hasActiveFilters).toBe(false);
  });

  it('should clear a single filter', () => {
    const { result } = renderHook(() => useFilters({ initialFilters: { status: 'open', type: 'major' } }));
    act(() => result.current.clearFilter('status'));
    expect(result.current.filters).toEqual({ type: 'major' });
    expect(result.current.activeFilterCount).toBe(1);
  });

  it('should not change state when clearing non-existent key', () => {
    const { result } = renderHook(() => useFilters({ initialFilters: { status: 'open' } }));
    act(() => result.current.clearFilter('nonexistent'));
    expect(result.current.filters).toEqual({ status: 'open' });
  });

  it('should clear all filters', () => {
    const { result } = renderHook(() => useFilters({ initialFilters: { status: 'open', type: 'major' } }));
    act(() => result.current.clearFilters());
    expect(result.current.filters).toEqual({});
    expect(result.current.hasActiveFilters).toBe(false);
  });

  it('should generate query string', () => {
    const { result } = renderHook(() => useFilters({ initialFilters: { status: 'open', type: 'major' } }));
    expect(result.current.queryString).toContain('status=open');
    expect(result.current.queryString).toContain('type=major');
  });

  it('should return empty query string when no filters', () => {
    const { result } = renderHook(() => useFilters());
    expect(result.current.queryString).toBe('');
  });

  it('should set filters via setFilters', () => {
    const { result } = renderHook(() => useFilters());
    act(() => result.current.setFilters({ foo: 'bar' }));
    expect(result.current.filters).toEqual({ foo: 'bar' });
  });
});
