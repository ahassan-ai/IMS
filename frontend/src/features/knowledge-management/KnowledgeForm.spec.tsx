import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import KnowledgeForm from './KnowledgeForm';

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

vi.mock('@/services/knowledge-management.service', () => ({
  knowledgeManagementService: {
    getById: vi.fn().mockResolvedValue(null),
    create: vi.fn().mockResolvedValue({}),
    update: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock('@/services/department.service', () => ({
  departmentService: {
    getAll: vi.fn().mockResolvedValue([]),
  },
}));

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

function Wrapper({ children }: { children: React.ReactNode }) {
  return <BrowserRouter><QueryClientProvider client={queryClient}>{children}</QueryClientProvider></BrowserRouter>;
}

describe('KnowledgeForm', () => {
  it('should render new article heading', () => {
    render(<Wrapper><KnowledgeForm /></Wrapper>);
    expect(screen.getByText('knowledge.newArticle')).toBeDefined();
  });

  it('should render back button', () => {
    render(<Wrapper><KnowledgeForm /></Wrapper>);
    expect(screen.getByText('common.back')).toBeDefined();
  });

  it('should render save button', () => {
    render(<Wrapper><KnowledgeForm /></Wrapper>);
    expect(screen.getByText('common.save')).toBeDefined();
  });
});
