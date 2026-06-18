import { render, screen, fireEvent } from '@testing-library/react';
import { EmptyState } from './EmptyState';
import { describe, it, expect, vi } from 'vitest';

describe('EmptyState', () => {
  it('should render title', () => {
    render(<EmptyState title="No items found" />);
    expect(screen.getByText('No items found')).toBeDefined();
  });

  it('should render description', () => {
    render(<EmptyState title="Empty" description="There are no records." />);
    expect(screen.getByText('There are no records.')).toBeDefined();
  });

  it('should render action button and handle click', () => {
    const onClick = vi.fn();
    render(<EmptyState title="Empty" action={{ label: 'Add Item', onClick }} />);
    fireEvent.click(screen.getByText('Add Item'));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('should render custom icon', () => {
    render(<EmptyState title="Empty" icon={<span>icon</span>} />);
    expect(screen.getByText('icon')).toBeDefined();
  });
});
