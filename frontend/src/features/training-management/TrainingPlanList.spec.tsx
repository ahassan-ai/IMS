import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/training.service', () => ({
  trainingService: { getPlans: vi.fn().mockResolvedValue({ data: [], meta: { total: 0, page: 1, limit: 25, totalPages: 0 } }), deletePlan: vi.fn() },
}));

import TrainingPlanList from './TrainingPlanList';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <TrainingPlanList />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

describe('TrainingPlanList', () => {
  it('renders new plan button', () => {
    renderPage();
    expect(screen.getByText('training.newPlan')).toBeInTheDocument();
  });

  it('renders export button', () => {
    renderPage();
    expect(screen.getByText('common.export')).toBeInTheDocument();
  });

  it('renders import button', () => {
    renderPage();
    expect(screen.getByText('common.import')).toBeInTheDocument();
  });
});
