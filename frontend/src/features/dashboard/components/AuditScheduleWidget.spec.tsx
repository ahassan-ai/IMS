import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', dir: () => 'ltr' } }),
}));

vi.mock('@/services/risk.service', () => ({
  riskService: {
    getAll: vi.fn().mockResolvedValue({ data: [] }),
  },
}));

vi.mock('@/services/audit.service', () => ({
  auditService: {
    getAll: vi.fn().mockResolvedValue({ data: [] }),
  },
}));

vi.mock('@/services/ai.service', () => ({
  aiService: {
    scheduleAudits: vi.fn().mockResolvedValue({ structuredData: { schedule: [] } }),
  },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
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

import { AuditScheduleWidget } from './AuditScheduleWidget';

describe('AuditScheduleWidget', () => {
  it('renders the heading', () => {
    render(
      <MemoryRouter>
        <AuditScheduleWidget />
      </MemoryRouter>
    );
    expect(screen.getByText('dashboard.riskBasedSchedule')).toBeInTheDocument();
  });

  it('renders empty state when no schedules', async () => {
    render(
      <MemoryRouter>
        <AuditScheduleWidget />
      </MemoryRouter>
    );
    await waitFor(() => {
      expect(screen.getByText('dashboard.noSchedule')).toBeInTheDocument();
    });
  });
});
