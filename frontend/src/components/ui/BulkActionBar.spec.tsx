import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { BulkActionBar } from './BulkActionBar';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('BulkActionBar', () => {
  const defaultProps = {
    selectedCount: 3,
    onDelete: vi.fn(),
    onDuplicate: vi.fn(),
    onClear: vi.fn(),
  };

  it('renders when selectedCount > 0', () => {
    render(<BulkActionBar {...defaultProps} />);
    expect(screen.getByText('common.selectedCount')).toBeTruthy();
  });

  it('does not render when selectedCount is 0', () => {
    const { container } = render(<BulkActionBar {...defaultProps} selectedCount={0} />);
    expect(container.innerHTML).toBe('');
  });

  it('calls onDuplicate when duplicate button is clicked', () => {
    render(<BulkActionBar {...defaultProps} />);
    fireEvent.click(screen.getByText('common.duplicate'));
    expect(defaultProps.onDuplicate).toHaveBeenCalled();
  });

  it('calls onDelete when delete button is clicked', () => {
    render(<BulkActionBar {...defaultProps} />);
    fireEvent.click(screen.getByText('common.delete'));
    expect(defaultProps.onDelete).toHaveBeenCalled();
  });

  it('calls onClear when clear button is clicked', () => {
    render(<BulkActionBar {...defaultProps} />);
    fireEvent.click(screen.getByTitle('common.clearSelection'));
    expect(defaultProps.onClear).toHaveBeenCalled();
  });

  it('disables buttons when loading', () => {
    render(<BulkActionBar {...defaultProps} loading />);
    const buttons = screen.getAllByRole('button');
    buttons.forEach((btn) => {
      if (btn.textContent?.includes('common.duplicate') || btn.textContent?.includes('common.delete')) {
        expect(btn).toBeDisabled();
      }
    });
  });

  it('renders children', () => {
    render(<BulkActionBar {...defaultProps}><span data-testid="child">extra</span></BulkActionBar>);
    expect(screen.getByTestId('child')).toBeTruthy();
  });
});
