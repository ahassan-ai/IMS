import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import CapaForm from './CapaForm';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: Record<string, unknown>) => opts?.defaultValue?.toString() || key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

vi.mock('@/services/capa.service', () => ({
  capaService: { getById: vi.fn(), create: vi.fn(), update: vi.fn() },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const renderComp = () => render(
  <QueryClientProvider client={queryClient}>
    <BrowserRouter><CapaForm /></BrowserRouter>
  </QueryClientProvider>
);

describe('CapaForm', () => {
  it('renders new CAPA form title', () => {
    renderComp();
    expect(screen.getByText(/capa\.newCapa/i)).toBeInTheDocument();
  });

  it('renders CAPA type select', () => {
    renderComp();
    expect(screen.getByText(/capa\.capaType/i)).toBeInTheDocument();
  });

  it('renders save and cancel buttons', () => {
    renderComp();
    expect(screen.getByText(/common\.save/i)).toBeInTheDocument();
    expect(screen.getByText(/common\.cancel/i)).toBeInTheDocument();
  });
});
