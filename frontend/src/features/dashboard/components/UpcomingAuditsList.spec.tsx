import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en' },
  }),
}));

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
});

import { UpcomingAuditsList } from './UpcomingAuditsList';

const baseEvent = {
  id: '1',
  title: 'Test Audit',
  auditNumber: 'AUD-2026-001',
  type: 'internal',
  start: new Date(Date.now() + 86400000 * 2).toISOString(),
  end: new Date(Date.now() + 86400000 * 3).toISOString(),
  status: 'planned',
  department: 'Engineering',
  leadAuditor: 'John Doe',
  site: 'HQ',
  isOverdue: false,
};

describe('UpcomingAuditsList', () => {
  it('renders nothing when events array is empty', () => {
    const { container } = render(<UpcomingAuditsList events={[]} onEventClick={vi.fn()} />);
    expect(container.innerHTML).toBe('');
  });

  it('renders event title and audit number', () => {
    render(<UpcomingAuditsList events={[baseEvent]} onEventClick={vi.fn()} />);
    expect(screen.getByText('Test Audit')).toBeInTheDocument();
    expect(screen.getByText('AUD-2026-001')).toBeInTheDocument();
  });

  it('renders department and lead auditor information', () => {
    render(<UpcomingAuditsList events={[baseEvent]} onEventClick={vi.fn()} />);
    expect(screen.getByText('Engineering')).toBeInTheDocument();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('renders overdue events with overdue badge', () => {
    const overdueEvent = { ...baseEvent, isOverdue: true, start: new Date(Date.now() - 86400000).toISOString() };
    render(<UpcomingAuditsList events={[overdueEvent]} onEventClick={vi.fn()} />);
    const matches = screen.getAllByText('audit.status.overdue');
    expect(matches.length).toBeGreaterThanOrEqual(1);
  });
});
