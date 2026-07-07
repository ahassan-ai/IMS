import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/services/audit.service', () => ({
  auditService: {
    getAll: vi.fn().mockResolvedValue({ data: [], total: 0 }),
    delete: vi.fn(),
  },
}));

import AuditList from './AuditList';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuditList />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

describe('AuditList', () => {
  it('renders new audit button', () => {
    renderPage();
    expect(screen.getByText('auditManagement.newAudit')).toBeInTheDocument();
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
