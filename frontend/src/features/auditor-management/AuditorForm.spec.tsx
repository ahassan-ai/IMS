import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AuditorForm from './AuditorForm';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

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

vi.mock('@/services/auditor.service', () => ({
  auditorService: {
    getById: vi.fn().mockResolvedValue(null),
    create: vi.fn().mockResolvedValue({}),
    update: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock('@/services/department.service', () => ({
  departmentService: {
    getAll: vi.fn().mockResolvedValue({ data: [] }),
  },
}));

describe('AuditorForm', () => {
  it('should render new auditor heading', () => {
    render(<QueryClientProvider client={queryClient}><BrowserRouter><AuditorForm /></BrowserRouter></QueryClientProvider>);
    expect(screen.getByText('auditor.newAuditor')).toBeDefined();
  });

  it('should render back button', () => {
    render(<QueryClientProvider client={queryClient}><BrowserRouter><AuditorForm /></BrowserRouter></QueryClientProvider>);
    expect(screen.getByText('common.back')).toBeDefined();
  });

  it('should render save button', () => {
    render(<QueryClientProvider client={queryClient}><BrowserRouter><AuditorForm /></BrowserRouter></QueryClientProvider>);
    expect(screen.getByText('common.save')).toBeDefined();
  });
});
