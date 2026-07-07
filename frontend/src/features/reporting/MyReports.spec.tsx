import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/advanced-reporting.service', () => ({
  advancedReportingService: {
    getDefinitions: vi.fn().mockResolvedValue([]),
    deleteDefinition: vi.fn(),
    generateReport: vi.fn(),
  },
}));

window.matchMedia = window.matchMedia || vi.fn().mockImplementation(() => ({ matches: false, addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() }));

import MyReports from './MyReports';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <MyReports />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

describe('MyReports', () => {
  it('renders create first report button', async () => {
    renderPage();
    expect(await screen.findByText('reports.createFirst')).toBeInTheDocument();
  });

  it('renders new report button', () => {
    renderPage();
    expect(screen.getByText('reports.newReport')).toBeInTheDocument();
  });

  it('shows empty state when no reports', async () => {
    renderPage();
    expect(await screen.findByText('reports.noReports')).toBeInTheDocument();
  });
});
