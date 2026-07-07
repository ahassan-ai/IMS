import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen } from '@testing-library/react';

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
});

import { AiResult } from './AiResult';

describe('AiResult', () => {
  it('returns null when data is empty', () => {
    const { container } = render(<AiResult data={{}} />);
    expect(container.innerHTML).toBe('');
  });

  it('renders the type label', () => {
    render(<AiResult data={{ type: 'finding', items: [] }} />);
    expect(screen.getByText('finding')).toBeInTheDocument();
  });

  it('renders items with label and value', () => {
    render(<AiResult data={{ type: 'ncr', items: [{ label: 'Severity', value: 'Major' }] }} />);
    expect(screen.getByText('Severity:')).toBeInTheDocument();
    expect(screen.getByText('Major')).toBeInTheDocument();
  });

  it('renders multiple items', () => {
    const items = [
      { label: 'Severity', value: 'Major' },
      { label: 'Clause', value: '8.3' },
    ];
    render(<AiResult data={{ type: 'analysis', items }} />);
    expect(screen.getByText('Severity:')).toBeInTheDocument();
    expect(screen.getByText('Clause:')).toBeInTheDocument();
    expect(screen.getByText('8.3')).toBeInTheDocument();
  });
});
