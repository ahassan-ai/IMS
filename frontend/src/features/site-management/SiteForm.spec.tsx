import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/site.service', () => ({
  siteService: { getById: vi.fn(), create: vi.fn(), update: vi.fn() },
}));
vi.mock('@/services/api', () => ({
  default: { get: vi.fn().mockResolvedValue({ data: [] }) },
}));

window.matchMedia = window.matchMedia || vi.fn().mockImplementation(() => ({ matches: false, addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() }));

import SiteForm from './SiteForm';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/sites/new']}>
        <SiteForm />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('SiteForm', () => {
  it('renders new site heading', () => {
    renderPage();
    expect(screen.getByText('site.newSite')).toBeInTheDocument();
  });

  it('renders back button', () => {
    renderPage();
    expect(screen.getByText('common.back')).toBeInTheDocument();
  });

  it('renders save button', () => {
    renderPage();
    expect(screen.getByText('common.save')).toBeInTheDocument();
  });
});
