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
        'common.page': 'page',
        'common.goTo': 'Go to',
        'common.goToPage': 'Go to page {page}',
      };
      return dict[key] || key;
    },
    i18n: { dir: () => 'ltr' },
  }),
}));

describe('Pagination', () => {
  it('should render page info', () => {
    render(<Pagination currentPage={1} totalPages={5} total={50} onPageChange={vi.fn()} />);
    expect(screen.getByText(/Showing/)).toBeInTheDocument();
    expect(screen.getAllByText('1').length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText('5')).toBeInTheDocument();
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

  it('should show page size selector when onPageSizeChange provided', () => {
    render(<Pagination currentPage={1} totalPages={5} total={50} onPageChange={vi.fn()} onPageSizeChange={vi.fn()} />);
    expect(screen.getByText(/10 \/ page/)).toBeInTheDocument();
  });

  it('should show go-to-page input when multiple pages', () => {
    render(<Pagination currentPage={1} totalPages={5} total={50} onPageChange={vi.fn()} />);
    expect(screen.getByText('Go to')).toBeInTheDocument();
  });
});
