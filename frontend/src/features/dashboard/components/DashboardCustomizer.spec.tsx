import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', dir: () => 'ltr' } }),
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

import { DashboardCustomizer } from './DashboardCustomizer';
import type { DashboardWidget } from '@/hooks/useDashboardWidgets';

const mockWidgets: DashboardWidget[] = [
  { id: 'kpi-row', title: 'dashboard.kpis', visible: true, order: 1 },
  { id: 'predictive-analytics', title: 'dashboard.predictiveAnalytics', visible: true, order: 2 },
  { id: 'anomaly-detection', title: 'dashboard.anomalyDetection', visible: false, order: 3 },
];

describe('DashboardCustomizer', () => {
  it('renders the customize title', () => {
    render(
      <DashboardCustomizer
        widgets={mockWidgets}
        onToggle={vi.fn()}
        onReorder={vi.fn()}
        onReset={vi.fn()}
        onClose={vi.fn()}
      />
    );
    expect(screen.getByText('dashboard.customizeTitle')).toBeInTheDocument();
  });

  it('renders basic widgets section', () => {
    render(
      <DashboardCustomizer
        widgets={mockWidgets}
        onToggle={vi.fn()}
        onReorder={vi.fn()}
        onReset={vi.fn()}
        onClose={vi.fn()}
      />
    );
    expect(screen.getByText('dashboard.basicWidgets')).toBeInTheDocument();
  });

  it('renders AI widgets section', () => {
    render(
      <DashboardCustomizer
        widgets={mockWidgets}
        onToggle={vi.fn()}
        onReorder={vi.fn()}
        onReset={vi.fn()}
        onClose={vi.fn()}
      />
    );
    expect(screen.getByText('dashboard.aiWidgets')).toBeInTheDocument();
  });

  it('renders hidden count when widgets are hidden', () => {
    render(
      <DashboardCustomizer
        widgets={mockWidgets}
        onToggle={vi.fn()}
        onReorder={vi.fn()}
        onReset={vi.fn()}
        onClose={vi.fn()}
      />
    );
    expect(screen.getByText((content) => content.startsWith('1'))).toBeInTheDocument();
  });

  it('renders widget titles', () => {
    render(
      <DashboardCustomizer
        widgets={mockWidgets}
        onToggle={vi.fn()}
        onReorder={vi.fn()}
        onReset={vi.fn()}
        onClose={vi.fn()}
      />
    );
    expect(screen.getByText('dashboard.kpis')).toBeInTheDocument();
    expect(screen.getByText('dashboard.predictiveAnalytics')).toBeInTheDocument();
  });

  it('renders reset and done buttons', () => {
    render(
      <DashboardCustomizer
        widgets={mockWidgets}
        onToggle={vi.fn()}
        onReorder={vi.fn()}
        onReset={vi.fn()}
        onClose={vi.fn()}
      />
    );
    expect(screen.getByText('common.reset')).toBeInTheDocument();
    expect(screen.getByText('common.done')).toBeInTheDocument();
  });
});
