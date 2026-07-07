import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import ResetPasswordPage from './ResetPasswordPage';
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
    resetPassword: vi.fn(),
  },
}));

vi.mock('@/components/ui/Button', () => ({
  Button: ({ children, loading, ...props }: { children: ReactNode; loading?: boolean; [key: string]: unknown }) => (
    <button {...props} disabled={loading}>{loading ? 'Loading...' : children}</button>
  ),
}));

describe('ResetPasswordPage', () => {
  const renderPage = (initialEntries = ['/reset-password?token=test-token']) =>
    render(
      <MemoryRouter initialEntries={initialEntries}>
        <ResetPasswordPage />
      </MemoryRouter>
    );

  it('should render reset password heading', () => {
    renderPage();
    expect(screen.getByRole('heading', { name: 'auth.resetPassword' })).toBeInTheDocument();
  });

  it('should render enter new password description', () => {
    renderPage();
    expect(screen.getByText('auth.enterNewPassword')).toBeInTheDocument();
  });

  it('should render new password input', () => {
    renderPage();
    expect(screen.getByLabelText('auth.newPassword')).toBeInTheDocument();
  });

  it('should render confirm password input', () => {
    renderPage();
    expect(screen.getByLabelText('auth.confirmPassword')).toBeInTheDocument();
  });

  it('should render reset password button', () => {
    renderPage();
    expect(screen.getByRole('button', { name: /auth\.resetPassword/ })).toBeInTheDocument();
  });

  it('should show success state after form submission', async () => {
    const { authService } = await import('@/services/auth.service');
    (authService.resetPassword as ReturnType<typeof vi.fn>).mockResolvedValueOnce({});

    renderPage();

    fireEvent.change(screen.getByLabelText('auth.newPassword'), { target: { value: 'NewPass123!' } });
    fireEvent.change(screen.getByLabelText('auth.confirmPassword'), { target: { value: 'NewPass123!' } });
    fireEvent.click(screen.getByRole('button', { name: /auth\.resetPassword/ }));

    expect(await screen.findByText('auth.passwordReset')).toBeInTheDocument();
    expect(screen.getByText('auth.redirectToLogin')).toBeInTheDocument();
  });

  it('should show error when passwords do not match', () => {
    renderPage();

    fireEvent.change(screen.getByLabelText('auth.newPassword'), { target: { value: 'Pass123!' } });
    fireEvent.change(screen.getByLabelText('auth.confirmPassword'), { target: { value: 'DifferentPass!' } });
    fireEvent.click(screen.getByRole('button', { name: /auth\.resetPassword/ }));

    expect(screen.getByText('validation.passwordsDoNotMatch')).toBeInTheDocument();
  });

  it('should show error when token is missing', () => {
    renderPage(['/reset-password']);

    fireEvent.change(screen.getByLabelText('auth.newPassword'), { target: { value: 'Pass123!' } });
    fireEvent.change(screen.getByLabelText('auth.confirmPassword'), { target: { value: 'Pass123!' } });
    fireEvent.click(screen.getByRole('button', { name: /auth\.resetPassword/ }));

    expect(screen.getByText('auth.invalidResetToken')).toBeInTheDocument();
  });
});
