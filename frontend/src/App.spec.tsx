import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import App from './App';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (k: string) => k, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
  withTranslation: () => (Component: any) => Component,
}));

vi.mock('@/stores/authStore', () => ({
  useAuthStore: () => ({ isAuthenticated: true, hasPermission: () => true, hasRole: () => true }),
}));

vi.mock('@/stores/uiStore', () => ({
  useUIStore: () => ({ sidebarCollapsed: false, setSidebarCollapsed: vi.fn(), direction: 'ltr', setDirection: vi.fn() }),
}));

vi.mock('@/features/auth/ProtectedRoute', () => ({
  default: ({ children }: { children: React.ReactNode; [key: string]: unknown }) => <>{children}</>,
}));

vi.mock('@/components/layout/Sidebar', () => ({ Sidebar: () => null }));
vi.mock('@/components/layout/TopHeader', () => ({ TopHeader: () => null }));
vi.mock('@/components/layout/Breadcrumb', () => ({ Breadcrumb: () => null }));

vi.mock('@/components/ui/LoadingSpinner', () => ({
  default: ({ fullScreen }: { fullScreen?: boolean; [key: string]: unknown }) => <div data-testid="loading-spinner" data-fullscreen={fullScreen} />,
}));

vi.mock('@/features/auth/LoginPage', () => ({ default: () => <div data-testid="login-page" /> }));
vi.mock('@/features/auth/RegisterPage', () => ({ default: () => <div data-testid="register-page" /> }));
vi.mock('@/features/dashboard/DashboardPage', () => ({ default: () => <div data-testid="dashboard-page" /> }));
vi.mock('@/features/settings/SettingsPage', () => ({ default: () => <div data-testid="settings-page" /> }));
vi.mock('@/features/profile/ProfilePage', () => ({ default: () => <div data-testid="profile-page" /> }));

function renderApp(route = '/') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('App', () => {
  it('renders login page at /login', () => {
    renderApp('/login');
    expect(screen.getByTestId('login-page')).toBeInTheDocument();
  });

  it('renders register page at /register', () => {
    renderApp('/register');
    expect(screen.getByTestId('register-page')).toBeInTheDocument();
  });

  it('redirects from / to /dashboard', async () => {
    renderApp('/');
    expect(await screen.findByTestId('dashboard-page')).toBeInTheDocument();
  });

  it('renders lazy dashboard page at /dashboard', async () => {
    renderApp('/dashboard');
    expect(await screen.findByTestId('dashboard-page')).toBeInTheDocument();
  });

  it('renders dashboard layout for unknown routes', async () => {
    renderApp('/unknown-route');
    await waitFor(() => {
      expect(screen.queryByTestId('loading-spinner')).not.toBeInTheDocument();
    });
    expect(document.querySelector('.page-enter')).toBeInTheDocument();
  });

  it('renders settings page at /settings', async () => {
    renderApp('/settings');
    expect(await screen.findByTestId('settings-page')).toBeInTheDocument();
  });

  it('renders profile page at /profile', async () => {
    renderApp('/profile');
    expect(await screen.findByTestId('profile-page')).toBeInTheDocument();
  });
});
