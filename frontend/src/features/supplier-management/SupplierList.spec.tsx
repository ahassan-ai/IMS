import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/services/supplier.service', () => ({
  supplierService: { getAll: vi.fn().mockResolvedValue({ data: [], meta: { total: 0, page: 1, limit: 25, totalPages: 0 } }), delete: vi.fn(), duplicate: vi.fn(), update: vi.fn() },
}));

import SupplierList from './SupplierList';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <SupplierList />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

describe('SupplierList', () => {
  it('renders new supplier button', () => {
    renderPage();
    expect(screen.getByText('supplier.newSupplier')).toBeInTheDocument();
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
