import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ApprovalMatrixForm from './ApprovalMatrixForm';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/services/approval-matrix.service', () => ({
  approvalMatrixService: {
    getById: vi.fn().mockResolvedValue({ id: '1', name: 'Test', entityType: 'document', description: '', status: 'draft', config: {}, levels: [], rules: [] }),
    create: vi.fn().mockResolvedValue({ id: '1' }),
    update: vi.fn().mockResolvedValue({}),
  },
}));

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

function Wrapper({ children }: { children: React.ReactNode }) {
  return <BrowserRouter><QueryClientProvider client={queryClient}>{children}</QueryClientProvider></BrowserRouter>;
}

describe('ApprovalMatrixForm', () => {
  it('should render new matrix heading', () => {
    render(<Wrapper><ApprovalMatrixForm /></Wrapper>);
    expect(screen.getByText('approvalMatrix.newMatrix')).toBeDefined();
  });

  it('should render save button', () => {
    render(<Wrapper><ApprovalMatrixForm /></Wrapper>);
    expect(screen.getByText('common.save')).toBeDefined();
  });

  it('should render settings section', () => {
    render(<Wrapper><ApprovalMatrixForm /></Wrapper>);
    expect(screen.getByText('common.settings')).toBeDefined();
  });

  it('should render approval levels section', () => {
    render(<Wrapper><ApprovalMatrixForm /></Wrapper>);
    expect(screen.getByText('approvalMatrix.approvalLevels')).toBeDefined();
  });
});
