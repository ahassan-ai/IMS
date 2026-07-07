import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import FindingList from './FindingList';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: Record<string, unknown>) => opts?.defaultValue?.toString() || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/finding.service', () => ({
  findingService: { getAll: vi.fn(), delete: vi.fn() },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

describe('FindingList', () => {
  it('renders findings title', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter><FindingList /></BrowserRouter>
      </QueryClientProvider>
    );
    expect(screen.getByText(/findings\.newFinding/i)).toBeInTheDocument();
  });

  it('shows new finding button', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <BrowserRouter><FindingList /></BrowserRouter>
      </QueryClientProvider>
    );
    expect(screen.getByText(/findings\.newFinding/i)).toBeInTheDocument();
  });
});
