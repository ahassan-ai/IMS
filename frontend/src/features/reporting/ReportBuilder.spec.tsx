import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

vi.mock('@/services/advanced-reporting.service', () => ({
  advancedReportingService: {
    getEntityTypes: vi.fn().mockResolvedValue([]),
    getEntityFields: vi.fn().mockResolvedValue([]),
    getDefinition: vi.fn(),
    createDefinition: vi.fn(),
    updateDefinition: vi.fn(),
  },
}));

window.matchMedia = window.matchMedia || vi.fn().mockImplementation(() => ({ matches: false, addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() }));

import ReportBuilder from './ReportBuilder';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/reports/builder/new']}>
        <ReportBuilder />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('ReportBuilder', () => {
  it('renders new report heading', () => {
    renderPage();
    expect(screen.getByText('reports.newReport')).toBeInTheDocument();
  });

  it('renders back button', () => {
    renderPage();
    expect(screen.getByText('common.back')).toBeInTheDocument();
  });

  it('renders save and cancel buttons', () => {
    renderPage();
    expect(screen.getByText('common.save')).toBeInTheDocument();
    expect(screen.getByText('common.cancel')).toBeInTheDocument();
  });
});
