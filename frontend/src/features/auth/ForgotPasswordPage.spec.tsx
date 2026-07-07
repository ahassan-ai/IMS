import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ForgotPasswordPage from './ForgotPasswordPage';
import { describe, it, expect, vi } from 'vitest';
import type { ReactNode } from 'react';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}));

vi.mock('@/services/auth.service', () => ({
  authService: {
    forgotPassword: vi.fn(),
  },
}));

vi.mock('@/components/ui/Button', () => ({
  Button: ({ children, loading, ...props }: { children: ReactNode; loading?: boolean; [key: string]: unknown }) => (
    <button {...props} disabled={loading}>{loading ? 'Loading...' : children}</button>
  ),
}));

describe('ForgotPasswordPage', () => {
  it('should render forgot password heading', () => {
    render(<MemoryRouter><ForgotPasswordPage /></MemoryRouter>);
    expect(screen.getByText('auth.forgotPassword')).toBeInTheDocument();
  });

  it('should render description text', () => {
    render(<MemoryRouter><ForgotPasswordPage /></MemoryRouter>);
    expect(screen.getByText('auth.forgotPasswordDesc')).toBeInTheDocument();
  });

  it('should render email input', () => {
    render(<MemoryRouter><ForgotPasswordPage /></MemoryRouter>);
    expect(screen.getByLabelText('auth.email')).toBeInTheDocument();
  });

  it('should render send reset link button', () => {
    render(<MemoryRouter><ForgotPasswordPage /></MemoryRouter>);
    expect(screen.getByText('auth.sendResetLink')).toBeInTheDocument();
  });

  it('should render back to login link', () => {
    render(<MemoryRouter><ForgotPasswordPage /></MemoryRouter>);
    const link = screen.getByText('auth.backToLogin').closest('a');
    expect(link?.getAttribute('href')).toBe('/login');
  });

  it('should show success state after form submission', async () => {
    const { authService } = await import('@/services/auth.service');
    (authService.forgotPassword as ReturnType<typeof vi.fn>).mockResolvedValueOnce({});

    render(<MemoryRouter><ForgotPasswordPage /></MemoryRouter>);

    fireEvent.change(screen.getByLabelText('auth.email'), { target: { value: 'test@example.com' } });
    fireEvent.click(screen.getByText('auth.sendResetLink'));

    expect(await screen.findByText('auth.checkEmail')).toBeInTheDocument();
    expect(screen.getByText('auth.resetSent')).toBeInTheDocument();
  });
});
