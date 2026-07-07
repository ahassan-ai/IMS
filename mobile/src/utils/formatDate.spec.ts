import { formatDate, formatDateTime } from './formatDate';

describe('formatDate', () => {
  it('returns empty string for null', () => {
    expect(formatDate(null)).toBe('');
  });

  it('returns empty string for undefined', () => {
    expect(formatDate(undefined)).toBe('');
  });

  it('formats a Date object correctly', () => {
    const date = new Date(2025, 0, 5);
    expect(formatDate(date)).toBe('2025-01-05');
  });

  it('formats an ISO string correctly', () => {
    expect(formatDate('2025-12-25T10:30:00.000Z')).toBe('2025-12-25');
  });

  it('pads single-digit month and day', () => {
    const date = new Date(2025, 2, 3);
    expect(formatDate(date)).toBe('2025-03-03');
  });
});

describe('formatDateTime', () => {
  it('returns empty string for null', () => {
    expect(formatDateTime(null)).toBe('');
  });

  it('returns empty string for undefined', () => {
    expect(formatDateTime(undefined)).toBe('');
  });

  it('formats date and time correctly', () => {
    const date = new Date(2025, 5, 15, 9, 5);
    expect(formatDateTime(date)).toBe('2025-06-15 09:05');
  });

  it('pads hours and minutes', () => {
    const date = new Date(2025, 0, 1, 3, 7);
    expect(formatDateTime(date)).toBe('2025-01-01 03:07');
  });
});
