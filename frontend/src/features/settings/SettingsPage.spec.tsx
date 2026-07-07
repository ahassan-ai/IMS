import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/authStore';
import type { User } from '@/types';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (k: string, opts?: { defaultValue?: string }) => opts?.defaultValue || k,
    i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' },
  }),
}));

vi.mock('@/services/auth.service', () => ({
  authService: {
    updateProfile: vi.fn(),
    getProfile: vi.fn(),
  },
}));

vi.mock('@/services/system-settings.service', () => ({
  systemSettingsService: {
    getAll: vi.fn().mockResolvedValue({
      data_retention_days: 365, audit_log_retention_days: 730,
      session_timeout_minutes: 60, max_login_attempts: 5,
    }),
    update: vi.fn(),
    getSmtp: vi.fn().mockResolvedValue({
      smtp_host: '', smtp_port: '587', smtp_user: '', smtp_pass: '', smtp_from: 'noreply@ims-system.com',
    }),
    updateSmtp: vi.fn(),
  },
}));

vi.mock('@/services/api', () => ({ default: { post: vi.fn() } }));

import SettingsPage from './SettingsPage';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <SettingsPage />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

describe('SettingsPage', () => {
  beforeEach(() => {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false, media: query, onchange: null,
        addListener: vi.fn(), removeListener: vi.fn(),
        addEventListener: vi.fn(), removeEventListener: vi.fn(), dispatchEvent: vi.fn(),
      })),
    });
    useAuthStore.setState(useAuthStore.getInitialState());
    useAuthStore.getState().setAuth(
      { id: '1', firstName: 'John', lastName: 'Doe', email: 'john@example.com', avatarUrl: '', roles: [], permissions: [], isActive: true, createdAt: '2024-01-01', updatedAt: '2024-01-01' } as unknown as User,
      'mock-token',
    );
    localStorage.clear();
  });

  it('renders back button', () => {
    renderPage();
    expect(screen.getByText('common.back')).toBeInTheDocument();
  });

  it('shows user name', () => {
    renderPage();
    expect(screen.getByText('John Doe')).toBeInTheDocument();
  });

  it('shows user email', () => {
    renderPage();
    expect(screen.getByText('john@example.com')).toBeInTheDocument();
  });

  it('renders tab navigation items', () => {
    renderPage();
    expect(screen.getByText('settings.security')).toBeInTheDocument();
    expect(screen.getByText('settings.preferences')).toBeInTheDocument();
    expect(screen.getByText('settings.notifications')).toBeInTheDocument();
    expect(screen.getByText('settings.system')).toBeInTheDocument();
  });

  it('renders profile form fields', () => {
    renderPage();
    expect(screen.getByText('user.firstName')).toBeInTheDocument();
    expect(screen.getByText('user.lastName')).toBeInTheDocument();
    expect(screen.getByText('user.jobTitle')).toBeInTheDocument();
  });

  it('renders save settings button', () => {
    renderPage();
    expect(screen.getByText('settings.saveSettings')).toBeInTheDocument();
  });
});
