import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/user.service', () => ({
  userService: { getAll: vi.fn().mockResolvedValue([]), delete: vi.fn() },
}));

import UserList from './UserList';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <UserList />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

describe('UserList', () => {
  it('renders title', () => {
    renderPage();
    expect(screen.getByText('user.newUser')).toBeInTheDocument();
  });

  it('renders new user button', () => {
    renderPage();
    expect(screen.getByText('user.newUser')).toBeInTheDocument();
  });
});
