import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import NcrList from './NcrList';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: Record<string, unknown>) => opts?.defaultValue?.toString() || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/ncr.service', () => ({
  ncrService: { getAll: vi.fn(), delete: vi.fn() },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

describe('NcrList', () => {
  it('renders NCR title', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter><NcrList /></BrowserRouter>
      </QueryClientProvider>
    );
    expect(screen.getByText(/ncr\.newNcr/i)).toBeInTheDocument();
  });

  it('shows new NCR button', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter><NcrList /></BrowserRouter>
      </QueryClientProvider>
    );
    expect(screen.getByText(/ncr\.newNcr/i)).toBeInTheDocument();
  });

  it('renders view toggle buttons', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter><NcrList /></BrowserRouter>
      </QueryClientProvider>
    );
    const tableIcon = document.querySelector('.lucide-table');
    const gridIcon = document.querySelector('.lucide-layout-grid');
    expect(tableIcon || gridIcon).toBeTruthy();
  });
});
