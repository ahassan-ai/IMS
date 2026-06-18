import { render, screen, fireEvent } from '@testing-library/react';
import { Textarea } from './Textarea';
import { describe, it, expect, vi } from 'vitest';

describe('Textarea', () => {
  it('should render with label', () => {
    render(<Textarea label="Description" />);
    expect(screen.getByText('Description')).toBeDefined();
    expect(screen.getByRole('textbox')).toBeDefined();
  });

  it('should display error message', () => {
    render(<Textarea label="Desc" error="This field is required" />);
    expect(screen.getByRole('alert')).toBeDefined();
    expect(screen.getByText('This field is required')).toBeDefined();
  });

  it('should display helper text when no error', () => {
    render(<Textarea label="Desc" helperText="Enter at least 10 characters" />);
    expect(screen.getByText('Enter at least 10 characters')).toBeDefined();
  });

  it('should not show helper text when error exists', () => {
    render(<Textarea label="Desc" error="Required" helperText="Enter details" />);
    expect(screen.getByText('Required')).toBeDefined();
    expect(() => screen.getByText('Enter details')).toThrow();
  });

  it('should forward value changes', () => {
    const handleChange = vi.fn();
    render(<Textarea label="Desc" onChange={handleChange} />);
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'test' } });
    expect(handleChange).toHaveBeenCalled();
  });

  it('should render required indicator', () => {
    render(<Textarea label="Name" required />);
    expect(screen.getByText('*')).toBeDefined();
  });
});
