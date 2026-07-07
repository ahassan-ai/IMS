import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/role.service', () => ({
  roleService: {
    getPermissions: vi.fn().mockResolvedValue([]),
    getById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
}));

window.matchMedia = window.matchMedia || vi.fn().mockImplementation(() => ({ matches: false, addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() }));

import RoleForm from './RoleForm';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/roles/new']}>
        <RoleForm />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('RoleForm', () => {
  it('renders spinner while loading', () => {
    renderPage();
    expect(document.querySelector('.animate-spin')).toBeInTheDocument();
  });

  it('renders back button after loading', async () => {
    renderPage();
    const back = await screen.findByText('common.back');
    expect(back).toBeInTheDocument();
  });

  it('renders save button after loading', async () => {
    renderPage();
    expect(await screen.findByText('common.save')).toBeInTheDocument();
  });
});
