import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import RiskForm from './RiskForm';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: Record<string, unknown>) => opts?.defaultValue?.toString() || key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

vi.mock('@/services/risk.service', () => ({
  riskService: { getById: vi.fn(), create: vi.fn(), update: vi.fn() },
}));

vi.mock('@/services/department.service', () => ({
  departmentService: { getAll: vi.fn().mockResolvedValue([]) },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const renderComp = () => render(
  <QueryClientProvider client={queryClient}>
    <BrowserRouter><RiskForm /></BrowserRouter>
  </QueryClientProvider>
);

describe('RiskForm', () => {
  it('renders new risk form title', () => {
    renderComp();
    expect(screen.getByText(/risk\.newRisk/i)).toBeInTheDocument();
  });

  it('renders risk category select', () => {
    renderComp();
    expect(screen.getByText(/risk\.riskCategory/i)).toBeInTheDocument();
  });

  it('renders save and cancel buttons', () => {
    renderComp();
    expect(screen.getByText(/common\.save/i)).toBeInTheDocument();
    expect(screen.getByText(/common\.cancel/i)).toBeInTheDocument();
  });
});
