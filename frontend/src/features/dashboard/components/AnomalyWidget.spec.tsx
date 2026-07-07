import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', dir: () => 'ltr' } }),
}));

vi.mock('@/services/predictive-analytics.service', () => ({
  predictiveAnalyticsService: {
    getAnomalies: vi.fn(),
  },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
});

import { AnomalyWidget } from './AnomalyWidget';
import { predictiveAnalyticsService } from '@/services/predictive-analytics.service';
import type { Mock } from 'vitest';

function renderWidget() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <AnomalyWidget />
    </QueryClientProvider>
  );
}

const mockAnomalyData = {
  anomalies: [
    { id: '1', ncrNumber: 'NCR-001', description: 'Test anomaly', severity: 'critical', riskLevel: 'high', zScore: 2.5, reason: 'Outlier detected' },
  ],
  summary: {
    totalAnalyzed: 100,
    anomaliesFound: 5,
    anomalyRate: 5,
    commonPatterns: ['Pattern A', 'Pattern B'],
  },
};

describe('AnomalyWidget', () => {
  it('renders loading state initially', () => {
    renderWidget();
    expect(document.querySelector('.animate-pulse')).toBeTruthy();
  });

  it('renders no data state when data is null', async () => {
    (predictiveAnalyticsService.getAnomalies as Mock).mockResolvedValue(null);
    renderWidget();
    await waitFor(() => {
      expect(screen.getByText('common.noData')).toBeInTheDocument();
    });
  });

  it('renders anomaly summary data', async () => {
    (predictiveAnalyticsService.getAnomalies as Mock).mockResolvedValue(mockAnomalyData);
    renderWidget();
    await waitFor(() => {
      expect(screen.getByText('5')).toBeInTheDocument();
      expect(screen.getByText('100')).toBeInTheDocument();
      expect(screen.getByText('5%')).toBeInTheDocument();
    });
  });

  it('renders anomaly items and common patterns', async () => {
    (predictiveAnalyticsService.getAnomalies as Mock).mockResolvedValue(mockAnomalyData);
    renderWidget();
    await waitFor(() => {
      expect(screen.getByText('NCR-001')).toBeInTheDocument();
      expect(screen.getByText('Pattern A')).toBeInTheDocument();
      expect(screen.getByText('Pattern B')).toBeInTheDocument();
    });
  });
});
