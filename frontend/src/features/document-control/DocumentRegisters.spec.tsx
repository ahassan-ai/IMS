import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import DocumentRegisters from './DocumentRegisters';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: Record<string, unknown>) => opts?.defaultValue?.toString() || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/document.service', () => ({
  documentService: {},
}));

vi.mock('@/services/user.service', () => ({
  userService: { getAll: vi.fn().mockResolvedValue([]) },
}));

vi.mock('@/services/api', () => ({
  default: {
    get: vi.fn().mockResolvedValue({ data: [] }),
    post: vi.fn().mockResolvedValue({}),
    patch: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

describe('DocumentRegisters', () => {
  it('renders inventory register tab button', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <DocumentRegisters />
        </BrowserRouter>
      </QueryClientProvider>
    );
    expect(screen.getByText('document.inventoryRegister')).toBeInTheDocument();
  });

  it('renders distribution register tab button', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <DocumentRegisters />
        </BrowserRouter>
      </QueryClientProvider>
    );
    expect(screen.getByText('document.distributionRegister')).toBeInTheDocument();
  });
});
