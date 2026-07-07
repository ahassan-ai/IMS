import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ProfilePage from './ProfilePage';
import { describe, it, expect, vi } from 'vitest';
import type { ReactNode } from 'react';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
    dir: () => 'ltr',
  }),
}));

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: {
      fullName: 'John Doe',
      email: 'john@example.com',
      firstName: 'John',
      lastName: 'Doe',
      jobTitle: 'Engineer',
      phone: '+123456789',
      isActive: true,
      roles: [{ id: '1', name: 'Admin' }],
      department: { name: 'Engineering' },
      site: { name: 'Main' },
      createdAt: '2024-01-01',
      lastLogin: '2024-06-01',
    },
    updateProfile: vi.fn(),
  }),
}));

vi.mock('@/components/ui/Card', () => ({
  Card: ({ children, title }: { children: ReactNode; title?: string; [key: string]: unknown }) => (
    <div data-testid="mock-card">
      {title && <h3>{title}</h3>}
      {children}
    </div>
  ),
}));

vi.mock('@/components/ui/Badge', () => ({
  Badge: ({ children, variant }: { children: ReactNode; variant?: string; [key: string]: unknown }) => <span data-testid="mock-badge" data-variant={variant}>{children}</span>,
}));

vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));

describe('ProfilePage', () => {
  it('should render user name', () => {
    render(<QueryClientProvider client={queryClient}><BrowserRouter><ProfilePage /></BrowserRouter></QueryClientProvider>);
    expect(screen.getByText('John Doe')).toBeDefined();
  });

  it('should render user email', () => {
    render(<QueryClientProvider client={queryClient}><BrowserRouter><ProfilePage /></BrowserRouter></QueryClientProvider>);
    expect(screen.getByText('john@example.com')).toBeDefined();
  });

  it('should render user job title', () => {
    render(<QueryClientProvider client={queryClient}><BrowserRouter><ProfilePage /></BrowserRouter></QueryClientProvider>);
    const jobTitles = screen.getAllByText('Engineer');
    expect(jobTitles.length).toBeGreaterThanOrEqual(1);
  });

  it('should render user roles', () => {
    render(<QueryClientProvider client={queryClient}><BrowserRouter><ProfilePage /></BrowserRouter></QueryClientProvider>);
    const admins = screen.getAllByText('Admin');
    expect(admins.length).toBeGreaterThanOrEqual(1);
  });
});
