import { render, screen } from '@testing-library/react';
import { ErrorBoundary } from './ErrorBoundary';
import { describe, it, expect, vi } from 'vitest';

beforeAll(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterAll(() => {
  vi.restoreAllMocks();
});

function Bomb({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) throw new Error('Test crash');
  return <div>All good</div>;
}

describe('ErrorBoundary', () => {
  it('should render children when no error', () => {
    render(<ErrorBoundary><div>Hello</div></ErrorBoundary>);
    expect(screen.getByText('Hello')).toBeDefined();
  });

  it('should render fallback on error', () => {
    render(<ErrorBoundary><Bomb shouldThrow /></ErrorBoundary>);
    expect(screen.getByText('Something went wrong')).toBeDefined();
    expect(screen.getByText('Test crash')).toBeDefined();
    expect(screen.getByText('Reload Page')).toBeDefined();
  });

  it('should render custom fallback', () => {
    render(<ErrorBoundary fallback={<div>Custom Error</div>}><Bomb shouldThrow /></ErrorBoundary>);
    expect(screen.getByText('Custom Error')).toBeDefined();
  });
});
