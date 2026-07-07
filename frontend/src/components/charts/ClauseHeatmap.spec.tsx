import { render, screen } from '@testing-library/react';
import { ClauseHeatmap } from './ClauseHeatmap';
import { describe, it, expect, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
  }),
}));

describe('ClauseHeatmap', () => {
  const data = [
    {
      clause: '4.1',
      departments: [
        { department: 'Engineering', compliance: 85 },
        { department: 'HR', compliance: 45 },
      ],
    },
    {
      clause: '4.2',
      departments: [
        { department: 'Engineering', compliance: 95 },
        { department: 'HR', compliance: 30 },
      ],
    },
  ];

  it('should render clause headers', () => {
    render(<ClauseHeatmap data={data} />);
    expect(screen.getByText('4.1')).toBeDefined();
    expect(screen.getByText('4.2')).toBeDefined();
  });

  it('should render department columns', () => {
    render(<ClauseHeatmap data={data} />);
    expect(screen.getByText('Engineering')).toBeDefined();
    expect(screen.getByText('HR')).toBeDefined();
  });

  it('should render compliance percentages', () => {
    render(<ClauseHeatmap data={data} />);
    expect(screen.getByText('85%')).toBeDefined();
    expect(screen.getByText('45%')).toBeDefined();
  });

  it('should show noData when empty', () => {
    render(<ClauseHeatmap data={[]} />);
    expect(screen.getByText('common.noData')).toBeDefined();
  });

  it('should show loading spinner when loading', () => {
    render(<ClauseHeatmap data={[]} loading />);
    expect(screen.getByText('common.loading')).toBeDefined();
  });

  it('should show noData when not loading with empty data', () => {
    render(<ClauseHeatmap data={[]} loading={false} />);
    expect(screen.getByText('common.noData')).toBeDefined();
  });
});
