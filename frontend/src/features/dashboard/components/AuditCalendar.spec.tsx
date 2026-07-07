import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { dir: () => 'ltr' } }),
}));

vi.mock('react-big-calendar', () => ({
  Calendar: ({ localizer, events, onSelectEvent }: { localizer: Record<string, unknown>; events: Record<string, unknown>[]; onSelectEvent?: (event: Record<string, unknown>) => void }) => (
    <div data-testid="big-calendar">
      {events.map((e: Record<string, unknown>) => (
        <div key={e.id} onClick={() => onSelectEvent?.(e)}>{e.title}</div>
      ))}
    </div>
  ),
  dateFnsLocalizer: vi.fn(() => ({})),
}));

import { AuditCalendar } from './AuditCalendar';

const mockEvents = [
  {
    id: '1',
    title: 'Test Audit',
    start: new Date('2026-06-20'),
    end: new Date('2026-06-21'),
    status: 'planned',
    auditNumber: 'AUD-2026-001',
    type: 'internal',
    department: 'Engineering',
    leadAuditor: 'John Doe',
    site: 'HQ',
    isOverdue: false,
  },
];

describe('AuditCalendar', () => {
  it('renders the calendar wrapper with correct height', () => {
    const { container } = render(<AuditCalendar events={[]} />);
    const wrapper = container.querySelector('.h-\\[500px\\]');
    expect(wrapper).toBeTruthy();
  });

  it('renders event titles from the big calendar', () => {
    render(<AuditCalendar events={mockEvents} />);
    expect(screen.getByText('Test Audit')).toBeInTheDocument();
  });

  it('renders multiple events', () => {
    const events = [
      ...mockEvents,
      { ...mockEvents[0], id: '2', title: 'Second Audit' },
    ];
    render(<AuditCalendar events={events} />);
    expect(screen.getByText('Test Audit')).toBeInTheDocument();
    expect(screen.getByText('Second Audit')).toBeInTheDocument();
  });

  it('renders with ltr direction', () => {
    const { container } = render(<AuditCalendar events={[]} />);
    expect(container.querySelector('[dir="ltr"]')).toBeTruthy();
  });
});
