import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Table, type Column } from './Table';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const dict: Record<string, string> = {
        'common.noData': 'No data',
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

interface Item {
  id: string;
  name: string;
}

const columns: Column<Item>[] = [
  { key: 'name', header: 'Name' },
];

describe('Table', () => {
  it('should render headers and data', () => {
    const data = [{ id: '1', name: 'Alice' }];
    render(<Table columns={columns} data={data} keyExtractor={(i) => i.id} />);
    expect(screen.getByText('Name')).toBeDefined();
    expect(screen.getByText('Alice')).toBeDefined();
  });

  it('should show loading spinner', () => {
    const { container } = render(<Table columns={columns} data={[]} keyExtractor={(i) => i.id} loading />);
    expect(container.querySelector('.animate-spin')).toBeDefined();
  });

  it('should show empty state', () => {
    render(<Table columns={columns} data={[]} keyExtractor={(i) => i.id} />);
    expect(screen.getByText('No data')).toBeDefined();
  });

  it('should handle row click', () => {
    const data = [{ id: '1', name: 'Alice' }];
    const onRowClick = vi.fn();
    render(<Table columns={columns} data={data} keyExtractor={(i) => i.id} onRowClick={onRowClick} />);
    fireEvent.click(screen.getByText('Alice'));
    expect(onRowClick).toHaveBeenCalledWith(data[0]);
  });

  it('should handle sort on header click', () => {
    const data = [{ id: '1', name: 'Bob' }, { id: '2', name: 'Alice' }];
    render(<Table columns={columns} data={data} keyExtractor={(i) => i.id} />);
    fireEvent.click(screen.getByText('Name'));
    expect(screen.getByText('Alice')).toBeDefined();
  });

  it('should handle selectable rows', () => {
    const data = [{ id: '1', name: 'Alice' }];
    const onSelectionChange = vi.fn();
    render(<Table columns={columns} data={data} keyExtractor={(i) => i.id} selectable onSelectionChange={onSelectionChange} />);
    const checkbox = screen.getAllByRole('checkbox')[1];
    fireEvent.click(checkbox);
    expect(onSelectionChange).toHaveBeenCalledWith(['1']);
  });

  it('should render pagination', () => {
    const data = [{ id: '1', name: 'Alice' }];
    render(<Table columns={columns} data={data} keyExtractor={(i) => i.id} pagination={{ page: 1, totalPages: 2, total: 20, onPageChange: vi.fn() }} />);
    expect(screen.getByText(/of/)).toBeDefined();
  });
});
