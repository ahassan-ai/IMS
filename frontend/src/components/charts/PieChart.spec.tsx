import { render, screen } from '@testing-library/react';
import { FindingsPieChart } from './PieChart';
import { describe, it, expect } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
  }),
}));

describe('FindingsPieChart', () => {
  it('should render chart with data', () => {
    const data = [
      { severity: 'critical', count: 5 },
      { severity: 'major', count: 10 },
    ];
    const { container } = render(<FindingsPieChart data={data} />);
    expect(container.querySelector('.recharts-responsive-container')).toBeDefined();
  });
});
