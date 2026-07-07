import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));

vi.mock('@/services/customer-satisfaction.service', () => ({
  customerSatisfactionService: {
    getSurveyById: vi.fn(),
    createSurvey: vi.fn(),
    updateSurvey: vi.fn(),
  },
}));

vi.mock('@/services/department.service', () => ({
  departmentService: { getAll: vi.fn().mockResolvedValue({ data: [] }) },
}));

import SurveyForm from './SurveyForm';

function renderForm(route = '/customer-satisfaction/new') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path="/customer-satisfaction/new" element={<SurveyForm />} />
          <Route path="/customer-satisfaction/:id/edit" element={<SurveyForm />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('SurveyForm', () => {
  it('renders save button', () => {
    renderForm();
    expect(screen.getByText('common.save')).toBeInTheDocument();
  });

  it('renders cancel button', () => {
    renderForm();
    expect(screen.getByText('common.cancel')).toBeInTheDocument();
  });

  it('renders heading for new survey', () => {
    renderForm();
    expect(screen.getByText('customerSatisfaction.newSurvey')).toBeInTheDocument();
  });
});
