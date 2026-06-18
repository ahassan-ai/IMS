import { render } from '@testing-library/react';
import LoadingSpinner from './LoadingSpinner';
import { describe, it, expect } from 'vitest';

describe('LoadingSpinner', () => {
  it('should render with default size', () => {
    const { container } = render(<LoadingSpinner />);
    const innerDiv = container.firstChild?.firstChild as HTMLElement;
    expect(innerDiv.className).toContain('h-8');
    expect(innerDiv.className).toContain('w-8');
  });

  it('should render with sm size', () => {
    const { container } = render(<LoadingSpinner size="sm" />);
    const innerDiv = container.firstChild?.firstChild as HTMLElement;
    expect(innerDiv.className).toContain('h-4');
    expect(innerDiv.className).toContain('w-4');
  });

  it('should render with lg size', () => {
    const { container } = render(<LoadingSpinner size="lg" />);
    const innerDiv = container.firstChild?.firstChild as HTMLElement;
    expect(innerDiv.className).toContain('h-12');
    expect(innerDiv.className).toContain('w-12');
  });
});
