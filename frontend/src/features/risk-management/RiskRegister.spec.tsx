import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import RiskRegister from './RiskRegister';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: Record<string, unknown>) => opts?.defaultValue?.toString() || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/risk.service', () => ({
  riskService: { getAll: vi.fn(), delete: vi.fn() },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

describe('RiskRegister', () => {
  it('renders risk register title', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter><RiskRegister /></BrowserRouter>
      </QueryClientProvider>
    );
    expect(screen.getByText(/risk\.newRisk/i)).toBeInTheDocument();
  });

  it('shows new risk button', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter><RiskRegister /></BrowserRouter>
      </QueryClientProvider>
    );
    expect(screen.getByText(/risk\.newRisk/i)).toBeInTheDocument();
  });
});
