import { render, screen, fireEvent } from '@testing-library/react';
import { ConfirmDialog } from './ConfirmDialog';
import { describe, it, expect, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const dict: Record<string, string> = {
        'common.areYouSure': 'Are you sure?',
        'common.confirmDelete': 'This action cannot be undone.',
        'common.cancel': 'Cancel',
        'common.confirm': 'Confirm',
      };
      return dict[key] || key;
    },
  }),
}));

describe('ConfirmDialog', () => {
  it('should render title and message', () => {
    render(<ConfirmDialog isOpen onClose={vi.fn()} onConfirm={vi.fn()} />);
    expect(screen.getByText('Are you sure?')).toBeDefined();
    expect(screen.getByText('This action cannot be undone.')).toBeDefined();
  });

  it('should render custom title and message', () => {
    render(<ConfirmDialog isOpen onClose={vi.fn()} onConfirm={vi.fn()} title="Delete?" message="Are you sure you want to delete?" />);
    expect(screen.getByText('Delete?')).toBeDefined();
    expect(screen.getByText('Are you sure you want to delete?')).toBeDefined();
  });

  it('should call onConfirm when confirm clicked', () => {
    const onConfirm = vi.fn();
    render(<ConfirmDialog isOpen onClose={vi.fn()} onConfirm={onConfirm} />);
    fireEvent.click(screen.getByText('Confirm'));
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('should call onClose when cancel clicked', () => {
    const onClose = vi.fn();
    render(<ConfirmDialog isOpen onClose={onClose} onConfirm={vi.fn()} />);
    fireEvent.click(screen.getByText('Cancel'));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('should disable confirm and cancel when loading', () => {
    render(<ConfirmDialog isOpen onClose={vi.fn()} onConfirm={vi.fn()} loading />);
    expect(screen.getByText('Confirm').closest('button')).toBeDisabled();
    expect(screen.getByText('Cancel').closest('button')).toBeDisabled();
  });

  it('should render custom labels', () => {
    render(<ConfirmDialog isOpen onClose={vi.fn()} onConfirm={vi.fn()} confirmLabel="Yes, delete" cancelLabel="No, keep" />);
    expect(screen.getByText('Yes, delete')).toBeDefined();
    expect(screen.getByText('No, keep')).toBeDefined();
  });
});
