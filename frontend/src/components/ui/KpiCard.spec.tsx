import { render, screen, fireEvent } from '@testing-library/react';
import { KpiCard } from './KpiCard';
import { describe, it, expect, vi } from 'vitest';
import { FileText } from 'lucide-react';

describe('KpiCard', () => {
  it('should render title and value', () => {
    render(<KpiCard title="Total Audits" value="42" icon={<FileText />} />);
    expect(screen.getByText('Total Audits')).toBeDefined();
    expect(screen.getByText('42')).toBeDefined();
  });

  it('should render suffix', () => {
    render(<KpiCard title="Rate" value="95" suffix="%" icon={<FileText />} />);
    expect(screen.getByText('95%')).toBeDefined();
  });

  it('should show loading state', () => {
    const { container } = render(<KpiCard title="Total" value="0" icon={<FileText />} loading />);
    expect(container.querySelector('.animate-pulse')).toBeDefined();
  });

  it('should render trend up', () => {
    render(<KpiCard title="Audits" value="10" icon={<FileText />} trend={{ value: 15, direction: 'up', label: 'vs last month' }} />);
    expect(screen.getByText('15%')).toBeDefined();
    expect(screen.getByText('vs last month')).toBeDefined();
  });

  it('should render trend down', () => {
    render(<KpiCard title="Audits" value="10" icon={<FileText />} trend={{ value: 5, direction: 'down', label: 'vs last month' }} />);
    expect(screen.getByText('5%')).toBeDefined();
    expect(screen.getByText('vs last month')).toBeDefined();
  });

  it('should handle click', () => {
    const onClick = vi.fn();
    render(<KpiCard title="Audits" value="10" icon={<FileText />} onClick={onClick} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('should not have button role without onClick', () => {
    render(<KpiCard title="Audits" value="10" icon={<FileText />} />);
    expect(screen.queryByRole('button')).toBeNull();
  });
});
