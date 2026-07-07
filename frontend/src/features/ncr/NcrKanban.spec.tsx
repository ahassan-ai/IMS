import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NcrKanban } from './NcrKanban';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: Record<string, unknown>) => opts?.defaultValue?.toString() || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/ncr.service', () => ({
  ncrService: {
    getAll: vi.fn().mockResolvedValue({
      data: [
        { id: '1', title: 'Calibration records incomplete', status: 'issued', severity: 'major' },
        { id: '2', title: 'Missing work instructions', status: 'issued', severity: 'minor' },
      ],
    }),
  },
}));

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

function Wrapper({ children }: { children: React.ReactNode }) {
  return <BrowserRouter><QueryClientProvider client={queryClient}>{children}</QueryClientProvider></BrowserRouter>;
}

describe('NcrKanban', () => {
  it('renders kanban columns with status labels', () => {
    render(<Wrapper><NcrKanban /></Wrapper>);
    expect(screen.getByText(/ncr\.status\.issued/i)).toBeInTheDocument();
    expect(screen.getByText(/ncr\.status\.closed/i)).toBeInTheDocument();
  });

  it('renders card titles from mock data', () => {
    render(<Wrapper><NcrKanban /></Wrapper>);
    expect(screen.getByText('Calibration records incomplete')).toBeInTheDocument();
    expect(screen.getByText('Missing work instructions')).toBeInTheDocument();
  });

  it('renders empty state for columns with no cards', () => {
    render(<Wrapper><NcrKanban /></Wrapper>);
    const noDataElements = screen.getAllByText(/common\.noData/i);
    expect(noDataElements.length).toBeGreaterThanOrEqual(5);
  });
});
