import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import LoginPage from './LoginPage';
import { describe, it, expect, vi } from 'vitest';
import type { ReactNode } from 'react';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}));

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({ login: vi.fn() }),
}));

vi.mock('@/components/ui/Button', () => ({
  Button: ({ children, loading, ...props }: { children: ReactNode; loading?: boolean; [key: string]: unknown }) => (
    <button {...props} disabled={loading}>{loading ? 'Loading...' : children}</button>
  ),
}));

describe('LoginPage', () => {
  it('should render welcome text', () => {
    render(<BrowserRouter><LoginPage /></BrowserRouter>);
    expect(screen.getByText('auth.welcomeBack')).toBeDefined();
  });

  it('should render sign in button', () => {
    render(<BrowserRouter><LoginPage /></BrowserRouter>);
    expect(screen.getByText('auth.signIn')).toBeDefined();
  });

  it('should render sign up link', () => {
    render(<BrowserRouter><LoginPage /></BrowserRouter>);
    const link = screen.getByText('auth.signUp').closest('a');
    expect(link?.getAttribute('href')).toBe('/register');
  });
});
