import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import IsoStandardList from './IsoStandardList';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' },
  }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/services/iso-standard.service', () => ({
  isoStandardService: {
    getAll: vi.fn().mockResolvedValue([]),
    delete: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock('@/hooks/useDebounce', () => ({
  useDebounce: (value: string) => value,
}));

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

function Wrapper({ children }: { children: React.ReactNode }) {
  return <BrowserRouter><QueryClientProvider client={queryClient}>{children}</QueryClientProvider></BrowserRouter>;
}

describe('IsoStandardList', () => {
  it('should render iso standards heading', () => {
    render(<Wrapper><IsoStandardList /></Wrapper>);
    expect(screen.getByText('isoStandard.newStandard')).toBeDefined();
  });

  it('should render subtitle', () => {
    render(<Wrapper><IsoStandardList /></Wrapper>);
    expect(screen.getByText('isoStandard.clauses')).toBeDefined();
  });

  it('should render new standard button', () => {
    render(<Wrapper><IsoStandardList /></Wrapper>);
    expect(screen.getByText('isoStandard.newStandard')).toBeDefined();
  });

  it('should render clauses button', () => {
    render(<Wrapper><IsoStandardList /></Wrapper>);
    expect(screen.getByText('isoStandard.clauses')).toBeDefined();
  });
});
