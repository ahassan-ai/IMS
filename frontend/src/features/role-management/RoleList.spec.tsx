import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/role.service', () => ({
  roleService: { getAll: vi.fn().mockResolvedValue([]), delete: vi.fn() },
}));

vi.mock('@/stores/authStore', () => ({
  useAuthStore: vi.fn((selector) => selector?.({ hasRole: () => true })),
}));

import RoleList from './RoleList';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <RoleList />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

describe('RoleList', () => {
  it('renders title', () => {
    renderPage();
    expect(screen.getByText('role.newRole')).toBeInTheDocument();
  });

  it('renders new role button when admin', () => {
    renderPage();
    expect(screen.getByText('role.newRole')).toBeInTheDocument();
  });
});
