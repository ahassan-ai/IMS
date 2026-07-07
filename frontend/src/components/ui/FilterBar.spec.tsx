import { render, screen, fireEvent } from '@testing-library/react';
import FilterBar, { type FilterField } from './FilterBar';
import { describe, it, expect, vi } from 'vitest';

const fields: FilterField[] = [
  { key: 'status', label: 'Status', type: 'select', options: [{ value: 'active', label: 'Active' }] },
  { key: 'date', label: 'Date', type: 'date' },
  { key: 'search', label: 'Search', type: 'text', placeholder: 'Search...' },
];

describe('FilterBar', () => {
  it('should render all fields', () => {
    render(<FilterBar fields={fields} values={{}} onChange={vi.fn()} onClear={vi.fn()} />);
    expect(screen.getByText('Status')).toBeDefined();
  });

  it('should call onChange on select', () => {
    const onChange = vi.fn();
    render(<FilterBar fields={fields} values={{}} onChange={onChange} onClear={vi.fn()} />);
    fireEvent.change(screen.getByRole('combobox'), { target: { value: 'active' } });
    expect(onChange).toHaveBeenCalledWith('status', 'active');
  });

  it('should not show clear button when no values', () => {
    render(<FilterBar fields={fields} values={{}} onChange={vi.fn()} onClear={vi.fn()} />);
    expect(screen.queryByText('Clear')).toBeNull();
  });

  it('should show clear button when values present', () => {
    render(<FilterBar fields={fields} values={{ status: 'active' }} onChange={vi.fn()} onClear={vi.fn()} />);
    expect(screen.getByText('Clear')).toBeDefined();
  });

  it('should call onClear when clear clicked', () => {
    const onClear = vi.fn();
    render(<FilterBar fields={fields} values={{ status: 'active' }} onChange={vi.fn()} onClear={onClear} />);
    fireEvent.click(screen.getByText('Clear'));
    expect(onClear).toHaveBeenCalledOnce();
  });

  it('should update date input', () => {
    const onChange = vi.fn();
    const { container } = render(<FilterBar fields={fields} values={{}} onChange={onChange} onClear={vi.fn()} />);
    const dateInput = container.querySelector('input[type="date"]')!;
    fireEvent.change(dateInput, { target: { value: '2025-01-01' } });
    expect(onChange).toHaveBeenCalledWith('date', '2025-01-01');
  });

  it('should update text input', () => {
    const onChange = vi.fn();
    render(<FilterBar fields={fields} values={{}} onChange={onChange} onClear={vi.fn()} />);
    fireEvent.change(screen.getByPlaceholderText('Search...'), { target: { value: 'foo' } });
    expect(onChange).toHaveBeenCalledWith('search', 'foo');
  });
});
