import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));

vi.mock('@/services/customer-satisfaction.service', () => ({
  customerSatisfactionService: {
    getSurveys: vi.fn().mockResolvedValue({ data: [], meta: { total: 0, totalPages: 1 } }),
    deleteSurvey: vi.fn(),
    duplicateSurvey: vi.fn(),
  },
}));

import SurveyList from './SurveyList';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <SurveyList />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('SurveyList', () => {
  it('renders new survey button', async () => {
    renderPage();
    expect(await screen.findByText('customerSatisfaction.newSurvey')).toBeInTheDocument();
  });

  it('renders export button', async () => {
    renderPage();
    expect(await screen.findByText('common.export')).toBeInTheDocument();
  });

  it('renders import button', async () => {
    renderPage();
    expect(await screen.findByText('common.import')).toBeInTheDocument();
  });
});
