import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import FindingForm from './FindingForm';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: Record<string, unknown>) => opts?.defaultValue?.toString() || key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

vi.mock('@/services/finding.service', () => ({
  findingService: { getById: vi.fn(), create: vi.fn(), update: vi.fn() },
}));

vi.mock('@/services/audit.service', () => ({
  auditService: { getAll: vi.fn().mockResolvedValue([]) },
}));

vi.mock('@/services/department.service', () => ({
  departmentService: { getAll: vi.fn().mockResolvedValue([]) },
}));

vi.mock('@/services/iso-standard.service', () => ({
  isoStandardService: { getAllClauses: vi.fn().mockResolvedValue([]) },
}));

vi.mock('@/services/user.service', () => ({
  userService: { getAll: vi.fn().mockResolvedValue([]) },
}));

vi.mock('@/services/document.service', () => ({
  documentService: { getAll: vi.fn().mockResolvedValue([]) },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

const renderComp = () => render(
  <QueryClientProvider client={queryClient}>
    <BrowserRouter><FindingForm /></BrowserRouter>
  </QueryClientProvider>
);

describe('FindingForm', () => {
  it('renders new finding form title', () => {
    renderComp();
    expect(screen.getByText(/findings\.newFinding/i)).toBeInTheDocument();
  });

  it('renders audit select field', () => {
    renderComp();
    expect(screen.getByText('Audit')).toBeInTheDocument();
  });

  it('renders save and cancel buttons', () => {
    renderComp();
    expect(screen.getByText(/common\.save/i)).toBeInTheDocument();
    expect(screen.getByText(/common\.cancel/i)).toBeInTheDocument();
  });
});
