import { buildPaginatedResult, normalizePagination, generateSequenceNumber } from './index';

describe('Core utilities', () => {
  describe('buildPaginatedResult', () => {
    it('should build paginated result with total pages', () => {
      const result = buildPaginatedResult([1, 2, 3], 25, 1, 10);
      expect(result.data).toEqual([1, 2, 3]);
      expect(result.total).toBe(25);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.totalPages).toBe(3);
    });

    it('should return at least 1 total page when total is 0', () => {
      const result = buildPaginatedResult([], 0, 1, 10);
      expect(result.totalPages).toBe(1);
    });
  });

  describe('normalizePagination', () => {
    it('should default to page 1 and limit 10', () => {
      const result = normalizePagination({});
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
      expect(result.sortBy).toBe('createdAt');
      expect(result.sortOrder).toBe('DESC');
    });

    it('should cap limit at 100', () => {
      const result = normalizePagination({ limit: 200 });
      expect(result.limit).toBe(100);
    });

    it('should enforce minimum page of 1', () => {
      const result = normalizePagination({ page: 0 });
      expect(result.page).toBe(1);
    });
  });

  describe('generateSequenceNumber', () => {
    it('should format sequence number with padding', () => {
      expect(generateSequenceNumber('AUD', 2026, 1)).toBe('AUD-2026-0001');
      expect(generateSequenceNumber('NCR', 2026, 999)).toBe('NCR-2026-0999');
    });
  });
});
