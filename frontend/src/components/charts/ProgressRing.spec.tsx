import { render, screen } from '@testing-library/react';
import { ProgressRing } from './ProgressRing';
import { describe, it, expect } from 'vitest';

describe('ProgressRing', () => {
  it('should render progress percentage', () => {
    render(<ProgressRing progress={75} />);
    expect(screen.getByText('75%')).toBeDefined();
  });

  it('should render with label', () => {
    render(<ProgressRing progress={50} label="Completion" />);
    expect(screen.getByText('Completion')).toBeDefined();
  });

  it('should render with custom size', () => {
    const { container } = render(<ProgressRing progress={80} size={200} />);
    const svg = container.querySelector('svg');
    expect(svg).toBeDefined();
    expect(svg?.getAttribute('width')).toBe('200');
    expect(svg?.getAttribute('height')).toBe('200');
  });

  it('should render green for high progress', () => {
    const { container } = render(<ProgressRing progress={90} />);
    const circles = container.querySelectorAll('circle');
    expect(circles[1]?.getAttribute('stroke')).toBe('#22c55e');
  });

  it('should render red for low progress', () => {
    const { container } = render(<ProgressRing progress={20} />);
    const circles = container.querySelectorAll('circle');
    expect(circles[1]?.getAttribute('stroke')).toBe('#ef4444');
  });

  it('should apply custom className', () => {
    const { container } = render(<ProgressRing progress={50} className="custom-class" />);
    expect(container.querySelector('.custom-class')).toBeDefined();
  });
});
