import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/user.service', () => ({
  userService: { getById: vi.fn(), create: vi.fn(), update: vi.fn() },
}));
vi.mock('@/services/department.service', () => ({
  departmentService: { getAll: vi.fn().mockResolvedValue([]) },
}));
vi.mock('@/services/site.service', () => ({
  siteService: { getAll: vi.fn().mockResolvedValue([]) },
}));
vi.mock('@/services/role.service', () => ({
  roleService: { getAll: vi.fn().mockResolvedValue([]) },
}));

window.matchMedia = window.matchMedia || vi.fn().mockImplementation(() => ({ matches: false, addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() }));

import UserForm from './UserForm';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/users/new']}>
        <UserForm />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('UserForm', () => {
  it('renders new user heading', () => {
    renderPage();
    expect(screen.getByText('user.newUser')).toBeInTheDocument();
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
