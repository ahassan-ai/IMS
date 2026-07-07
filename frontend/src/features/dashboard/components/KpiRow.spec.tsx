import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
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

import type { KpiData } from '@/types';
import { KpiRow } from './KpiRow';

describe('KpiRow', () => {
  it('renders loading skeletons when loading is true', () => {
    const { container } = render(<KpiRow loading />);
    const skeletons = container.querySelectorAll('.animate-pulse');
    expect(skeletons.length).toBeGreaterThan(0);
  });

  it('renders error state with retry button when error is true', () => {
    const onRetry = vi.fn();
    render(<KpiRow error onRetry={onRetry} />);
    expect(screen.getByText('common.errorOccurred')).toBeInTheDocument();
    expect(screen.getByText('common.retry')).toBeInTheDocument();
  });

  it('renders KPI items with default data', () => {
    render(<KpiRow />);
    expect(screen.getByText('dashboard.auditCompletionRate')).toBeInTheDocument();
  });

  it('renders KPI values with provided data', () => {
    const data = { auditCompletionRate: 85, totalAudits: 42, completedAudits: 0, openFindings: 0, openNcrs: 0, overdueItems: 0, capaEffectiveness: 0, complianceRate: 0, totalFindings: 0, openCapa: 0, overdueRate: 0, majorNcrs: 0, minorNcrs: 0, observations: 0, ofis: 0, overdueAudits: 0, overdueCapas: 0, auditEffectiveness: 0, closureRate: 0 } as KpiData;
    render(<KpiRow data={data} />);
    expect(screen.getByText('dashboard.auditCompletionRate')).toBeInTheDocument();
    expect(screen.getByText('dashboard.kpis.totalAudits')).toBeInTheDocument();
  });
});
