import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', dir: () => 'ltr' } }),
}));

vi.mock('@/services/predictive-analytics.service', () => ({
  predictiveAnalyticsService: {
    getForecast: vi.fn(),
  },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  AreaChart: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  Area: () => <div>Area</div>,
  XAxis: () => <div>XAxis</div>,
  YAxis: () => <div>YAxis</div>,
  CartesianGrid: () => <div>CartesianGrid</div>,
  Tooltip: () => <div>Tooltip</div>,
  Legend: () => <div>Legend</div>,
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

import { ForecastWidget } from './ForecastWidget';
import { predictiveAnalyticsService } from '@/services/predictive-analytics.service';
import type { Mock } from 'vitest';

function renderWidget() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <ForecastWidget />
    </QueryClientProvider>
  );
}

describe('ForecastWidget', () => {
  it('renders loading state initially', () => {
    renderWidget();
    expect(document.querySelector('.animate-pulse')).toBeTruthy();
  });

  it('renders no data state when forecast is empty', async () => {
    (predictiveAnalyticsService.getForecast as Mock).mockResolvedValue({ forecast: [], confidence: 0, trend: 'stable', changePercent: 0, recommendations: [] });
    renderWidget();
    await waitFor(() => {
      expect(screen.getByText('common.noData')).toBeInTheDocument();
    });
  });

  it('renders chart when forecast data is present', async () => {
    (predictiveAnalyticsService.getForecast as Mock).mockResolvedValue({
      forecast: [{ month: '2026-07', predicted: 10, lowerBound: 5, upperBound: 15 }],
      confidence: 85,
      trend: 'increasing',
      changePercent: 10,
      recommendations: ['Monitor closely'],
    });
    renderWidget();
    await waitFor(() => {
      expect(screen.getByText('CartesianGrid')).toBeInTheDocument();
    });
  });
});
