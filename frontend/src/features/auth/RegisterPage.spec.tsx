import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import RegisterPage from './RegisterPage';
import { describe, it, expect, vi } from 'vitest';
import type { ReactNode } from 'react';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}));

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ register: vi.fn() }),
}));

vi.mock('@/components/ui/Button', () => ({
  Button: ({ children, loading, ...props }: { children: ReactNode; loading?: boolean; [key: string]: unknown }) => (
    <button {...props} disabled={loading}>{loading ? 'Loading...' : children}</button>
  ),
}));

describe('RegisterPage', () => {
  it('should render registration title', () => {
    render(<BrowserRouter><RegisterPage /></BrowserRouter>);
    expect(screen.getByText('auth.register')).toBeDefined();
  });

  it('should render sign up button', () => {
    render(<BrowserRouter><RegisterPage /></BrowserRouter>);
    expect(screen.getByText('auth.signUp')).toBeDefined();
  });

  it('should render sign in link', () => {
    render(<BrowserRouter><RegisterPage /></BrowserRouter>);
    const link = screen.getByText('auth.signIn').closest('a');
    expect(link?.getAttribute('href')).toBe('/login');
  });
});
