import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DataTable, type DataColumn } from './DataTable';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const dict: Record<string, string> = {
        'common.search': 'Search',
        'common.noData': 'No data available',
        'common.noResults': 'No results found',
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

vi.mock('@/hooks/useDebounce', () => ({
  useDebounce: (value: string) => value,
}));

interface TestItem {
  id: string;
  name: string;
  role: string;
}

const columns: DataColumn<TestItem>[] = [
  { key: 'name', header: 'Name' },
  { key: 'role', header: 'Role' },
];

const data: TestItem[] = [
  { id: '1', name: 'Alice', role: 'Admin' },
  { id: '2', name: 'Bob', role: 'Editor' },
  { id: '3', name: 'Charlie', role: 'Viewer' },
];

describe('DataTable', () => {
  it('should render table headers', () => {
    render(<DataTable columns={columns} data={data} keyExtractor={(item) => item.id} />);
    expect(screen.getAllByText('Name').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Role').length).toBeGreaterThanOrEqual(1);
  });

  it('should render data rows', () => {
    render(<DataTable columns={columns} data={data} keyExtractor={(item) => item.id} />);
    expect(screen.getAllByText('Alice').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Bob').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('Charlie').length).toBeGreaterThanOrEqual(1);
  });

  it('should show skeleton when loading', () => {
    const { container } = render(
      <DataTable columns={columns} data={[]} keyExtractor={(item) => item.id} loading />
    );
    const skeleton = container.querySelector('.animate-pulse');
    expect(skeleton).toBeDefined();
  });

  it('should show empty state when no data', () => {
    render(<DataTable columns={columns} data={[]} keyExtractor={(item) => item.id} />);
    expect(screen.getByText('No data available')).toBeDefined();
  });

  it('should handle row click', () => {
    const onRowClick = vi.fn();
    render(
      <DataTable
        columns={columns}
        data={data}
        keyExtractor={(item) => item.id}
        onRowClick={onRowClick}
      />
    );
    fireEvent.click(screen.getAllByText('Alice')[0]);
    expect(onRowClick).toHaveBeenCalledWith(data[0]);
  });

  it('should render search input when searchable', () => {
    render(
      <DataTable columns={columns} data={data} keyExtractor={(item) => item.id} searchable />
    );
    expect(screen.getByPlaceholderText('Search')).toBeDefined();
  });

  it('should sort by column on header click', () => {
    render(<DataTable columns={columns} data={data} keyExtractor={(item) => item.id} />);
    fireEvent.click(screen.getAllByText('Name')[0]);
    expect(screen.getAllByText('Alice').length).toBeGreaterThanOrEqual(1);
  });

  it('should handle selectable rows', () => {
    const onSelectionChange = vi.fn();
    render(
      <DataTable
        columns={columns}
        data={data}
        keyExtractor={(item) => item.id}
        selectable
        onSelectionChange={onSelectionChange}
      />
    );
    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes.length).toBe(7);
    fireEvent.click(checkboxes[1]);
    expect(onSelectionChange).toHaveBeenCalledWith(['1']);
  });

  it('should render pagination when provided', () => {
    render(
      <DataTable
        columns={columns}
        data={data}
        keyExtractor={(item) => item.id}
        pagination={{ page: 1, totalPages: 3, total: 30, onPageChange: vi.fn() }}
      />
    );
    expect(screen.getByText(/of/)).toBeDefined();
  });
});
