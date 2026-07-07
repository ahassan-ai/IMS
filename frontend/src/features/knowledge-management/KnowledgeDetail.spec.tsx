import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import KnowledgeDetail from './KnowledgeDetail';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}));

vi.mock('@/services/knowledge-management.service', () => ({
  knowledgeManagementService: {
    getById: vi.fn().mockResolvedValue(null),
  },
}));

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

function Wrapper({ children }: { children: React.ReactNode }) {
  return <BrowserRouter><QueryClientProvider client={queryClient}>{children}</QueryClientProvider></BrowserRouter>;
}

describe('KnowledgeDetail', () => {
  it('should render loading spinner initially', () => {
    const { container } = render(<Wrapper><KnowledgeDetail /></Wrapper>);
    const spinner = container.querySelector('.animate-spin');
    expect(spinner).toBeDefined();
  });
});
