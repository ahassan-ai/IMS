import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import CapaList from './CapaList';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: Record<string, unknown>) => opts?.defaultValue?.toString() || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/capa.service', () => ({
  capaService: { getAll: vi.fn(), delete: vi.fn() },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

describe('CapaList', () => {
  it('renders CAPA title', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter><CapaList /></BrowserRouter>
      </QueryClientProvider>
    );
    expect(screen.getByText(/capa\.newCapa/i)).toBeInTheDocument();
  });

  it('shows new CAPA button', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter><CapaList /></BrowserRouter>
      </QueryClientProvider>
    );
    expect(screen.getByText(/capa\.newCapa/i)).toBeInTheDocument();
  });
});
