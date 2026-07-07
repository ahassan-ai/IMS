import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));

vi.mock('@/services/certificate.service', () => ({
  certificateService: {
    getById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    updateStatus: vi.fn(),
  },
}));

vi.mock('@/services/iso-standard.service', () => ({
  isoStandardService: { getAll: vi.fn().mockResolvedValue({ data: [] }) },
}));

vi.mock('@/services/attachment.service', () => ({
  attachmentService: { upload: vi.fn() },
}));

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ user: { id: 'u1', firstName: 'John', lastName: 'Doe', email: 'john@test.com' }, isAuthenticated: true }),
}));

import CertificateForm from './CertificateForm';

function renderForm(route = '/certificates/new') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path="/certificates/new" element={<CertificateForm />} />
          <Route path="/certificates/:id/edit" element={<CertificateForm />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('CertificateForm', () => {
  it('renders new certificate heading', () => {
    renderForm();
    expect(screen.getByText('certificate.newCertificate')).toBeInTheDocument();
  });

  it('renders form subtitle', () => {
    renderForm();
    expect(screen.getByText('certificate.formSubtitle')).toBeInTheDocument();
  });

  it('renders save and cancel buttons', () => {
    renderForm();
    expect(screen.getByText('common.save')).toBeInTheDocument();
    expect(screen.getByText('common.cancel')).toBeInTheDocument();
  });
});
