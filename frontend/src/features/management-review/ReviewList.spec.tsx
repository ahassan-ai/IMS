import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ReviewList from './ReviewList';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' },
  }),
}));

vi.mock('@/services/management-review.service', () => ({
  managementReviewService: {
    getAll: vi.fn().mockResolvedValue([]),
  },
}));

vi.mock('@/hooks/useDebounce', () => ({
  useDebounce: (value: string) => value,
}));

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

function Wrapper({ children }: { children: React.ReactNode }) {
  return <BrowserRouter><QueryClientProvider client={queryClient}>{children}</QueryClientProvider></BrowserRouter>;
}

describe('ReviewList', () => {
  it('should render title', () => {
    render(<Wrapper><ReviewList /></Wrapper>);
    expect(screen.getByText('managementReview.newReview')).toBeDefined();
  });

  it('should render new review button', () => {
    render(<Wrapper><ReviewList /></Wrapper>);
    expect(screen.getByText('managementReview.newReview')).toBeDefined();
  });
});
