import { render } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { Skeleton, SkeletonCard, SkeletonTable, SkeletonAvatar, SkeletonLine, SkeletonChart } from './Skeleton';

describe('Skeleton', () => {
  it('renders with default variant (text)', () => {
    const { container } = render(<Skeleton />);
    const div = container.firstChild as HTMLElement;
    expect(div.className).toContain('animate-pulse');
    expect(div.className).toContain('h-4');
    expect(div.className).toContain('w-full');
  });

  it('renders circular variant', () => {
    const { container } = render(<Skeleton variant="circular" />);
    expect(container.firstChild?.className).toContain('rounded-full');
  });

  it('renders rounded variant', () => {
    const { container } = render(<Skeleton variant="rounded" />);
    expect(container.firstChild?.className).toContain('rounded-lg');
  });

  it('renders rectangular variant', () => {
    const { container } = render(<Skeleton variant="rectangular" />);
    expect(container.firstChild?.className).toContain('rounded-none');
  });

  it('applies custom width and height', () => {
    const { container } = render(<Skeleton width="100px" height="50px" />);
    const div = container.firstChild as HTMLElement;
    expect(div.style.width).toBe('100px');
    expect(div.style.height).toBe('50px');
  });

  it('applies custom className', () => {
    const { container } = render(<Skeleton className="custom-class" />);
    expect(container.firstChild?.className).toContain('custom-class');
  });
});

describe('SkeletonCard', () => {
  it('renders skeleton card', () => {
    const { container } = render(<SkeletonCard />);
    expect(container.firstChild?.className).toContain('rounded-xl');
  });

  it('applies custom className', () => {
    const { container } = render(<SkeletonCard className="extra" />);
    expect(container.firstChild?.className).toContain('extra');
  });
});

describe('SkeletonTable', () => {
  it('renders default rows and columns', () => {
    const { container } = render(<SkeletonTable />);
    const rows = container.querySelectorAll('div > div > div');
    expect(rows.length).toBeGreaterThan(0);
  });

  it('renders custom number of rows and columns', () => {
    const { container } = render(<SkeletonTable rows={3} columns={2} />);
    const rows = container.firstChild as HTMLElement;
    expect(rows.children.length).toBeGreaterThanOrEqual(3);
  });
});

describe('SkeletonAvatar', () => {
  it('renders default md size', () => {
    const { container } = render(<SkeletonAvatar />);
    expect(container.firstChild?.className).toContain('h-12');
  });

  it('renders sm size', () => {
    const { container } = render(<SkeletonAvatar size="sm" />);
    expect(container.firstChild?.className).toContain('h-8');
  });

  it('renders lg size', () => {
    const { container } = render(<SkeletonAvatar size="lg" />);
    expect(container.firstChild?.className).toContain('h-16');
  });
});

describe('SkeletonLine', () => {
  it('renders skeleton line', () => {
    const { container } = render(<SkeletonLine />);
    expect(container.firstChild?.className).toContain('h-4');
  });

  it('applies custom className', () => {
    const { container } = render(<SkeletonLine className="w-1/2" />);
    expect(container.firstChild?.className).toContain('w-1/2');
  });
});

describe('SkeletonChart', () => {
  it('renders skeleton chart with default height', () => {
    const { container } = render(<SkeletonChart />);
    expect(container.firstChild?.className).toContain('h-64');
  });

  it('renders with custom height', () => {
    const { container } = render(<SkeletonChart height="h-32" />);
    expect(container.firstChild?.className).toContain('h-32');
  });
});
