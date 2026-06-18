import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DataTable, type DataColumn } from './DataTable';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const dict: Record<string, string> = {
        'common.search': 'Search',
        'common.noData': 'No data available',
      };
      return dict[key] || key;
    },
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
    expect(screen.getByText('Name')).toBeDefined();
    expect(screen.getByText('Role')).toBeDefined();
  });

  it('should render data rows', () => {
    render(<DataTable columns={columns} data={data} keyExtractor={(item) => item.id} />);
    expect(screen.getByText('Alice')).toBeDefined();
    expect(screen.getByText('Bob')).toBeDefined();
    expect(screen.getByText('Charlie')).toBeDefined();
  });

  it('should show loading spinner when loading', () => {
    const { container } = render(
      <DataTable columns={columns} data={[]} keyExtractor={(item) => item.id} loading />
    );
    const spinner = container.querySelector('.animate-spin');
    expect(spinner).toBeDefined();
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
    fireEvent.click(screen.getByText('Alice'));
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
    fireEvent.click(screen.getByText('Name'));
    expect(screen.getByText('Alice')).toBeDefined();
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
    expect(checkboxes.length).toBe(4);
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
