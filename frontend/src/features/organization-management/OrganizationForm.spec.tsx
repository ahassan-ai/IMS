import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import OrganizationForm from './OrganizationForm';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' },
  }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/services/organization.service', () => ({
  organizationService: {
    getById: vi.fn().mockResolvedValue(null),
    create: vi.fn().mockResolvedValue({}),
    update: vi.fn().mockResolvedValue({}),
    updateStatus: vi.fn().mockResolvedValue({}),
  },
}));

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

describe('OrganizationForm', () => {
  it('should render new organization heading', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <OrganizationForm />
        </BrowserRouter>
      </QueryClientProvider>
    );
    expect(screen.getByText('organization.newOrganization')).toBeDefined();
  });

  it('should render back button', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <OrganizationForm />
        </BrowserRouter>
      </QueryClientProvider>
    );
    expect(screen.getByText('common.back')).toBeDefined();
  });

  it('should render save button', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter>
          <OrganizationForm />
        </BrowserRouter>
      </QueryClientProvider>
    );
    expect(screen.getByText('common.save')).toBeDefined();
  });
});
