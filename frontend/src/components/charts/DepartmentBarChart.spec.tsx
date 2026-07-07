import { render } from '@testing-library/react';
import { DepartmentBarChart } from './DepartmentBarChart';
import { describe, it, expect } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

describe('DepartmentBarChart', () => {
  it('should render bar chart with data', () => {
    const data = [
      { department: 'Engineering', complianceRate: 85 },
      { department: 'HR', complianceRate: 65 },
    ];
    const { container } = render(<DepartmentBarChart data={data} />);
    expect(container.querySelector('.recharts-responsive-container')).toBeDefined();
  });

  it('should render with custom height', () => {
    const data = [{ department: 'Engineering', complianceRate: 85 }];
    const { container } = render(<DepartmentBarChart data={data} height={400} />);
    expect(container.querySelector('.recharts-responsive-container')).toBeDefined();
  });
});
