import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));

vi.mock('@/services/certificate.service', () => ({
  certificateService: {
    getAll: vi.fn().mockResolvedValue({ data: [], meta: { total: 0, totalPages: 1 } }),
    getStats: vi.fn().mockResolvedValue({ total: 0, active: 0, expired: 0, expiringSoon: 0, avgRemainingDays: null, withoutExpiry: 0 }),
    delete: vi.fn(),
    duplicate: vi.fn(),
    bulkUpdateStatus: vi.fn(),
  },
}));

import CertificateList from './CertificateList';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <CertificateList />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('CertificateList', () => {
  it('renders new certificate button', async () => {
    renderPage();
    expect(await screen.findByText('certificate.newCertificate')).toBeInTheDocument();
  });

  it('renders export button', async () => {
    renderPage();
    expect(await screen.findByText('common.export')).toBeInTheDocument();
  });

  it('renders import button', async () => {
    renderPage();
    expect(await screen.findByText('common.import')).toBeInTheDocument();
  });

  it('renders stat cards', async () => {
    renderPage();
    expect(await screen.findByText('certificate.stats.total')).toBeInTheDocument();
    expect(screen.getByText('certificate.stats.active')).toBeInTheDocument();
    expect(screen.getByText('certificate.stats.expired')).toBeInTheDocument();
  });
});
