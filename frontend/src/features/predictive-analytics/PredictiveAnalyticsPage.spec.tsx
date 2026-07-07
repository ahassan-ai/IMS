import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' },
  }),
}));

const mockForecast = vi.hoisted(() => ({
  forecast: [
    { month: '2026-01', predicted: 5, lowerBound: 3, upperBound: 7 },
    { month: '2026-02', predicted: 6, lowerBound: 4, upperBound: 8 },
  ],
  confidence: 0.85,
  trend: 'increasing',
  changePercent: 10,
  recommendations: ['Increase monitoring in Q2'],
}));

const mockTrends = vi.hoisted(() => ({
  period: '2026-H1',
  totalNcrs: 50,
  openNcrs: 12,
  closedNcrs: 38,
  avgClosureDays: 14,
  byRiskLevel: { low: 20, medium: 15, high: 10, critical: 5 },
  byDepartment: { Engineering: 10, Sales: 8 },
  byProcessArea: { Production: 12, Quality: 8 },
}));

const mockAnomalies = vi.hoisted(() => ({
  anomalies: [
    { id: 'a1', ncrNumber: 'NCR-2026-001', description: 'Spike', severity: 'high', riskLevel: 'critical', zScore: 2.5, reason: 'Statistical outlier' },
  ],
  summary: {
    totalAnalyzed: 100,
    anomaliesFound: 1,
    anomalyRate: 1,
    commonPatterns: ['Q1 spike'],
  },
}));

const mockDeptRisks = vi.hoisted(() => [
  { departmentId: 'd1', departmentName: 'Engineering', riskScore: 75, riskLevel: 'high' as const, ncrCount: 10, findingCount: 5, avgClosureDays: 12, trend: 'stable' as const, factors: [] },
  { departmentId: 'd2', departmentName: 'Sales', riskScore: 30, riskLevel: 'low' as const, ncrCount: 3, findingCount: 1, avgClosureDays: 8, trend: 'improving' as const, factors: [] },
]);

vi.mock('@/services/predictive-analytics.service', () => ({
  predictiveAnalyticsService: {
    getForecast: vi.fn().mockResolvedValue(mockForecast),
    getTrends: vi.fn().mockResolvedValue(mockTrends),
    getAnomalies: vi.fn().mockResolvedValue(mockAnomalies),
    getDepartmentRisks: vi.fn().mockResolvedValue(mockDeptRisks),
  },
}));

import PredictiveAnalyticsPage from './PredictiveAnalyticsPage';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <PredictiveAnalyticsPage />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('PredictiveAnalyticsPage', () => {
  it('renders stat cards', async () => {
    renderPage();
    expect(await screen.findByText('predictive.forecastTrend')).toBeInTheDocument();
    expect(screen.getByText('predictive.predictedNcrs')).toBeInTheDocument();
    expect(screen.getByText('predictive.anomaliesDetected')).toBeInTheDocument();
    expect(screen.getByText('predictive.highRiskDepts')).toBeInTheDocument();
  });

  it('renders forecast chart section', async () => {
    renderPage();
    expect(await screen.findByText('predictive.ncrForecast')).toBeInTheDocument();
  });

  it('renders NCRs by risk section', async () => {
    renderPage();
    expect(await screen.findByText('predictive.ncrsByRisk')).toBeInTheDocument();
  });

  it('renders department risk scores section', async () => {
    renderPage();
    expect(await screen.findByText('predictive.departmentRiskScores')).toBeInTheDocument();
  });

  it('renders anomaly detection section', async () => {
    renderPage();
    expect(await screen.findByText('predictive.anomalyDetection')).toBeInTheDocument();
  });

  it('renders trend analysis section', async () => {
    renderPage();
    expect(await screen.findByText('predictive.trendAnalysis')).toBeInTheDocument();
  });
});
