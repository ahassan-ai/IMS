import { render, screen } from '@testing-library/react';
import { RiskHeatMap } from './RiskHeatMap';
import { describe, it, expect } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
  }),
}));

describe('RiskHeatMap', () => {
  const heatmap = [
    { category: 'operational', very_low: 2, low: 3, medium: 4, high: 1, very_high: 0, critical: 0 },
    { category: 'financial', very_low: 0, low: 1, medium: 2, high: 3, very_high: 1, critical: 1 },
  ];
  const categories = ['operational', 'financial'];
  const levels = ['very_low', 'low', 'medium', 'high', 'very_high', 'critical'];
  const overview = {
    total: 18,
    highCount: 5,
    mediumCount: 6,
    lowCount: 4,
    openCount: 10,
    mitigatedCount: 5,
    closedCount: 3,
  };

  it('should render overview stats', () => {
    render(<RiskHeatMap heatmap={heatmap} categories={categories} levels={levels} overview={overview} />);
    expect(screen.getByText('18')).toBeDefined();
    expect(screen.getByText('5')).toBeDefined();
    expect(screen.getByText('6')).toBeDefined();
    const lowValues = screen.getAllByText('4');
    expect(lowValues.length).toBeGreaterThanOrEqual(1);
  });

  it('should render category rows', () => {
    render(<RiskHeatMap heatmap={heatmap} categories={categories} levels={levels} overview={overview} />);
    expect(screen.getByText('operational')).toBeDefined();
    expect(screen.getByText('financial')).toBeDefined();
  });

  it('should show noData when heatmap empty', () => {
    render(<RiskHeatMap heatmap={[]} categories={categories} levels={levels} overview={overview} />);
    expect(screen.getByText('common.noData')).toBeDefined();
  });
});
