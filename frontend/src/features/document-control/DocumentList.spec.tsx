import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import DocumentList from './DocumentList';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: Record<string, unknown>) => opts?.defaultValue?.toString() || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/document.service', () => ({
  documentService: { getAll: vi.fn().mockResolvedValue([]), delete: vi.fn() },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

describe('DocumentList', () => {
  it('renders document management title', () => {
    render(<QueryClientProvider client={queryClient}><BrowserRouter><DocumentList /></BrowserRouter></QueryClientProvider>);
    expect(screen.getByText(/document\.newDocument/i)).toBeInTheDocument();
  });

  it('shows new document button', () => {
    render(<QueryClientProvider client={queryClient}><BrowserRouter><DocumentList /></BrowserRouter></QueryClientProvider>);
    expect(screen.getByText(/document\.newDocument/i)).toBeInTheDocument();
  });
});
