import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Pagination } from './Pagination';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const dict: Record<string, string> = {
        'common.showing': 'Showing',
        'common.of': 'of',
        'common.items': 'items',
        'common.previous': 'Previous',
        'common.next': 'Next',
      };
      return dict[key] || key;
    },
  }),
}));

describe('Pagination', () => {
  it('should render page info', () => {
    render(<Pagination currentPage={1} totalPages={5} total={50} onPageChange={vi.fn()} />);
    expect(screen.getByText('Showing 1\u201310 of 50 items')).toBeInTheDocument();
  });

  it('should disable previous on first page', () => {
    render(<Pagination currentPage={1} totalPages={5} total={50} onPageChange={vi.fn()} />);
    expect(screen.getByText('Previous').closest('button')).toBeDisabled();
  });

  it('should disable next on last page', () => {
    render(<Pagination currentPage={5} totalPages={5} total={50} onPageChange={vi.fn()} />);
    expect(screen.getByText('Next').closest('button')).toBeDisabled();
  });

  it('should call onPageChange when page button clicked', () => {
    const handlePageChange = vi.fn();
    render(<Pagination currentPage={1} totalPages={5} total={50} onPageChange={handlePageChange} />);
    fireEvent.click(screen.getByText('2'));
    expect(handlePageChange).toHaveBeenCalledWith(2);
  });
});
