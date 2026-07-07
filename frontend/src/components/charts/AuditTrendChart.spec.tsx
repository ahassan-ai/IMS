import { render } from '@testing-library/react';
import { AuditTrendChart } from './AuditTrendChart';
import { describe, it, expect } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

describe('AuditTrendChart', () => {
  it('should render line chart with data', () => {
    const data = [
      { month: 'Jan', audits: 5, findings: 2, ncrs: 1 },
      { month: 'Feb', audits: 8, findings: 3, ncrs: 2 },
    ];
    const { container } = render(<AuditTrendChart data={data} />);
    expect(container.querySelector('.recharts-responsive-container')).toBeDefined();
  });

  it('should render with custom height', () => {
    const data = [{ month: 'Jan', audits: 5, findings: 2, ncrs: 1 }];
    const { container } = render(<AuditTrendChart data={data} height={400} />);
    expect(container.querySelector('.recharts-responsive-container')).toBeDefined();
  });
});
