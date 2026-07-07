import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import DocumentForm from './DocumentForm';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: Record<string, unknown>) => opts?.defaultValue?.toString() || key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

vi.mock('@/services/document.service', () => ({
  documentService: { getById: vi.fn(), create: vi.fn(), update: vi.fn(), addVersion: vi.fn() },
}));

vi.mock('@/services/attachment.service', () => ({
  attachmentService: { upload: vi.fn() },
}));

vi.mock('@/services/department.service', () => ({
  departmentService: { getAll: vi.fn().mockResolvedValue([]) },
}));

vi.mock('@/services/user.service', () => ({
  userService: { getAll: vi.fn().mockResolvedValue([]) },
}));

vi.mock('@/services/api', () => ({
  default: { get: vi.fn().mockResolvedValue({ data: {} }) },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const renderComp = () => render(
  <QueryClientProvider client={queryClient}>
    <BrowserRouter><DocumentForm /></BrowserRouter>
  </QueryClientProvider>
);

describe('DocumentForm', () => {
  it('renders new document form title', () => {
    renderComp();
    expect(screen.getByText(/document\.newDocument/i)).toBeInTheDocument();
  });

  it('renders document title input', () => {
    renderComp();
    expect(screen.getByText(/document\.documentTitle/i)).toBeInTheDocument();
  });

  it('renders save and cancel buttons', () => {
    renderComp();
    expect(screen.getByText(/common\.save/i)).toBeInTheDocument();
    expect(screen.getByText(/common\.cancel/i)).toBeInTheDocument();
  });
});
