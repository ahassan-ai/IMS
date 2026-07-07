import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import DashboardLayout from './DashboardLayout';
import { describe, it, expect, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', dir: () => 'ltr' },
  }),
}));

vi.mock('@/stores/uiStore', () => ({
  useUIStore: () => ({ sidebarCollapsed: false, setSidebarCollapsed: vi.fn(), direction: 'ltr' }),
}));

vi.mock('@/components/layout/Sidebar', () => ({
  Sidebar: () => <div data-testid="mock-sidebar">Sidebar</div>,
}));

vi.mock('@/components/layout/TopHeader', () => ({
  TopHeader: () => <div data-testid="mock-top-header">TopHeader</div>,
}));

vi.mock('@/components/layout/Breadcrumb', () => ({
  Breadcrumb: () => <div data-testid="mock-breadcrumb">Breadcrumb</div>,
}));

function renderLayout() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter><DashboardLayout /></MemoryRouter>
    </QueryClientProvider>
  );
}

describe('DashboardLayout', () => {
  it('should render sidebar, header, and breadcrumb', () => {
    renderLayout();
    expect(screen.getByTestId('mock-sidebar')).toBeDefined();
    expect(screen.getByTestId('mock-top-header')).toBeDefined();
    expect(screen.getByTestId('mock-breadcrumb')).toBeDefined();
  });

  it('should render with ltr direction', () => {
    const { container } = renderLayout();
    expect(container.querySelector('[dir="ltr"]')).toBeDefined();
  });
});
