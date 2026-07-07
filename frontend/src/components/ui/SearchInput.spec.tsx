import { render, screen, fireEvent } from '@testing-library/react';
import { SearchInput } from './SearchInput';
import { describe, it, expect, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe('SearchInput', () => {
  it('should render with value', () => {
    render(<SearchInput value="test" onChange={vi.fn()} />);
    expect(screen.getByDisplayValue('test')).toBeDefined();
  });

  it('should call onChange on input', () => {
    const onChange = vi.fn();
    render(<SearchInput value="" onChange={onChange} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'new' } });
    expect(onChange).toHaveBeenCalledWith('new');
  });

  it('should show clear button when value exists', () => {
    render(<SearchInput value="text" onChange={vi.fn()} />);
    expect(screen.getByRole('button')).toBeDefined();
  });

  it('should clear on button click', () => {
    const onChange = vi.fn();
    render(<SearchInput value="text" onChange={onChange} />);
    fireEvent.click(screen.getByRole('button'));
    expect(onChange).toHaveBeenCalledWith('');
  });

  it('should not show clear button when empty', () => {
    render(<SearchInput value="" onChange={vi.fn()} />);
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('should render custom placeholder', () => {
    render(<SearchInput value="" onChange={vi.fn()} placeholder="Search..." />);
    expect(screen.getByPlaceholderText('Search...')).toBeDefined();
  });
});
