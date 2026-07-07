import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/dashboard.service', () => ({
  dashboardService: {
    getKpis: vi.fn(),
    getTrends: vi.fn(),
    getAuditProgress: vi.fn(),
    getDepartmentPerformance: vi.fn(),
    getFindingsSummary: vi.fn(),
    getClauseHeatmap: vi.fn(),
    getRiskHeatmap: vi.fn(),
    getExecutiveSummary: vi.fn(),
    getCalendar: vi.fn(),
  },
}));

vi.mock('@/components/charts/AuditTrendChart', () => ({
  AuditTrendChart: () => <div>AuditTrendChart</div>,
}));
vi.mock('@/components/charts/PieChart', () => ({
  FindingsPieChart: () => <div>FindingsPieChart</div>,
}));
vi.mock('@/components/charts/DepartmentBarChart', () => ({
  DepartmentBarChart: () => <div>DepartmentBarChart</div>,
}));
vi.mock('@/components/charts/ClauseHeatmap', () => ({
  ClauseHeatmap: () => <div>ClauseHeatmap</div>,
}));
vi.mock('@/components/charts/RiskHeatMap', () => ({
  RiskHeatMap: () => <div>RiskHeatMap</div>,
}));

vi.mock('./components/KpiRow', () => ({
  KpiRow: ({ loading }: { loading?: boolean }) => <div>{loading ? 'KpiRow Loading' : 'KpiRow'}</div>,
}));
vi.mock('./components/AuditCalendar', () => ({
  AuditCalendar: () => <div>AuditCalendar</div>,
}));
vi.mock('./components/UpcomingAuditsList', () => ({
  UpcomingAuditsList: () => <div>UpcomingAuditsList</div>,
}));

import DashboardPage from './DashboardPage';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <DashboardPage />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

describe('DashboardPage', () => {
  it('renders analytics button', () => {
    renderPage();
    expect(screen.getByText('Analytics')).toBeInTheDocument();
  });

  it('renders customize button', () => {
    renderPage();
    expect(screen.getByText('common.customize')).toBeInTheDocument();
  });

  it('renders executive dashboard card title', () => {
    renderPage();
    expect(screen.getByText('dashboard.executiveDashboard')).toBeInTheDocument();
  });

  it('renders KpiRow component', () => {
    renderPage();
    expect(screen.getByText('KpiRow Loading')).toBeInTheDocument();
  });
});
