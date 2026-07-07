import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ReviewDetail from './ReviewDetail';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/services/management-review.service', () => ({
  managementReviewService: {
    getById: vi.fn().mockResolvedValue({
      id: '1', title: 'Test Review', date: '2025-01-15', period: 'quarterly',
      status: 'draft', chairperson: 'John Doe', attendees: 'Alice, Bob',
      inputs: [], outputs: [],
    }),
    addOutput: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock('@/services/user.service', () => ({
  userService: {
    getAll: vi.fn().mockResolvedValue([]),
  },
}));

function Wrapper({ children }: { children: React.ReactNode }) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return (
    <MemoryRouter initialEntries={['/management-review/1']}>
      <Routes>
        <Route path="/management-review/:id" element={<QueryClientProvider client={queryClient}>{children}</QueryClientProvider>} />
      </Routes>
    </MemoryRouter>
  );
}

describe('ReviewDetail', () => {
  it('should render review title', async () => {
    render(<Wrapper><ReviewDetail /></Wrapper>);
    expect((await screen.findAllByText('Test Review')).length).toBeGreaterThan(0);
  });

  it('should render auto generate button', async () => {
    render(<Wrapper><ReviewDetail /></Wrapper>);
    expect(await screen.findByText('managementReview.autoGenerate')).toBeDefined();
  });
});
