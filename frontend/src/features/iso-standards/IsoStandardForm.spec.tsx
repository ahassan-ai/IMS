import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import IsoStandardForm from './IsoStandardForm';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
    dir: () => 'ltr',
  }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/services/iso-standard.service', () => ({
  isoStandardService: {
    getById: vi.fn().mockResolvedValue(null),
    create: vi.fn().mockResolvedValue({}),
    update: vi.fn().mockResolvedValue({}),
  },
}));

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

function Wrapper({ children }: { children: React.ReactNode }) {
  return <BrowserRouter><QueryClientProvider client={queryClient}>{children}</QueryClientProvider></BrowserRouter>;
}

describe('IsoStandardForm', () => {
  it('should render new standard heading', () => {
    render(<Wrapper><IsoStandardForm /></Wrapper>);
    expect(screen.getByText('isoStandard.newStandard')).toBeDefined();
  });

  it('should render back button', () => {
    render(<Wrapper><IsoStandardForm /></Wrapper>);
    expect(screen.getByText('common.back')).toBeDefined();
  });

  it('should render save button', () => {
    render(<Wrapper><IsoStandardForm /></Wrapper>);
    expect(screen.getByText('common.save')).toBeDefined();
  });
});
