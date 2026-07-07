import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ReviewForm from './ReviewForm';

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

vi.mock('@/services/management-review.service', () => ({
  managementReviewService: {
    getById: vi.fn().mockResolvedValue(null),
    create: vi.fn().mockResolvedValue({}),
    update: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock('@/services/user.service', () => ({
  userService: {
    getAll: vi.fn().mockResolvedValue([]),
  },
}));

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

function Wrapper({ children }: { children: React.ReactNode }) {
  return <BrowserRouter><QueryClientProvider client={queryClient}>{children}</QueryClientProvider></BrowserRouter>;
}

describe('ReviewForm', () => {
  it('should render new review heading', () => {
    render(<Wrapper><ReviewForm /></Wrapper>);
    expect(screen.getByText('managementReview.newReview')).toBeDefined();
  });

  it('should render cancel button', () => {
    render(<Wrapper><ReviewForm /></Wrapper>);
    expect(screen.getByText('common.cancel')).toBeDefined();
  });

  it('should render save button', () => {
    render(<Wrapper><ReviewForm /></Wrapper>);
    expect(screen.getByText('common.save')).toBeDefined();
  });
});
