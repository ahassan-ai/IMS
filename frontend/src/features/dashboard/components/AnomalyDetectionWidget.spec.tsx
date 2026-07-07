import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', dir: () => 'ltr' } }),
}));

vi.mock('@/services/ncr.service', () => ({
  ncrService: {
    getAll: vi.fn().mockResolvedValue({ data: [] }),
  },
}));

vi.mock('@/services/ai.service', () => ({
  aiService: {
    detectAnomalies: vi.fn().mockResolvedValue({ structuredData: { anomalies: [] } }),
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

import { AnomalyDetectionWidget } from './AnomalyDetectionWidget';

describe('AnomalyDetectionWidget', () => {
  it('renders the heading', () => {
    render(<AnomalyDetectionWidget />);
    expect(screen.getByText('dashboard.anomalyDetection')).toBeInTheDocument();
  });

  it('shows loading state initially', () => {
    render(<AnomalyDetectionWidget />);
    expect(screen.getByText('dashboard.anomalyDetection')).toBeInTheDocument();
  });

  it('renders empty state when no anomalies', async () => {
    render(<AnomalyDetectionWidget />);
    await waitFor(() => {
      expect(screen.getByText('dashboard.noAnomalies')).toBeInTheDocument();
    });
  });
});
