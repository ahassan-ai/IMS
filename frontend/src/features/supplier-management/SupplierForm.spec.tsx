import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/services/supplier.service', () => ({
  supplierService: { getById: vi.fn().mockResolvedValue(null), create: vi.fn(), update: vi.fn() },
}));

import SupplierForm from './SupplierForm';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/suppliers/new']}>
        <SupplierForm />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('SupplierForm', () => {
  it('renders new supplier heading', () => {
    renderPage();
    expect(screen.getByText('supplier.newSupplier')).toBeInTheDocument();
  });

  it('renders save button', () => {
    renderPage();
    expect(screen.getByText('common.save')).toBeInTheDocument();
  });

  it('renders cancel button', () => {
    renderPage();
    expect(screen.getByText('common.cancel')).toBeInTheDocument();
  });
});
