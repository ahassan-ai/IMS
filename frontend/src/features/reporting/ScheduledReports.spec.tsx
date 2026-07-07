import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

vi.mock('@/services/advanced-reporting.service', () => ({
  advancedReportingService: {
    getDefinitions: vi.fn().mockResolvedValue([]),
    getSchedules: vi.fn().mockResolvedValue([]),
    createSchedule: vi.fn(),
    deleteSchedule: vi.fn(),
    updateSchedule: vi.fn(),
  },
}));

window.matchMedia = window.matchMedia || vi.fn().mockImplementation(() => ({ matches: false, addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() }));

import ScheduledReports from './ScheduledReports';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/reports/schedules']}>
        <ScheduledReports />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('ScheduledReports', () => {
  it('renders title', () => {
    renderPage();
    expect(screen.getByText('reports.scheduledReports')).toBeInTheDocument();
  });

  it('renders hint text', () => {
    renderPage();
    expect(screen.getByText('reports.scheduledHint')).toBeInTheDocument();
  });

  it('renders new schedule button', () => {
    renderPage();
    expect(screen.getByText('reports.newSchedule')).toBeInTheDocument();
  });

  it('shows empty state', async () => {
    renderPage();
    expect(await screen.findByText('reports.noSchedules')).toBeInTheDocument();
  });
});
