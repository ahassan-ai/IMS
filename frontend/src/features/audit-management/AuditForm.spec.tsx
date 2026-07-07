import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

vi.mock('react-hook-form', () => ({
  useForm: () => ({
    register: (name: string) => ({ name, onChange: vi.fn(), onBlur: vi.fn(), ref: vi.fn() }),
    handleSubmit: (fn: (...args: unknown[]) => void) => (e?: { preventDefault?: () => void }) => { e?.preventDefault?.(); fn({}); },
    reset: vi.fn(),
    formState: { errors: {}, isSubmitting: false },
  }),
}));

vi.mock('@hookform/resolvers/zod', () => ({ zodResolver: vi.fn(() => (data: Record<string, unknown>) => ({ values: data, errors: {} })) }));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/services/audit.service', () => ({
  auditService: {
    create: vi.fn(),
    update: vi.fn(),
    getById: vi.fn().mockResolvedValue({}),
    updateStatus: vi.fn(),
  },
}));

vi.mock('@/services/api', () => ({
  default: {
    get: vi.fn().mockResolvedValue({ data: { data: [] } }),
  },
}));

import AuditForm from './AuditForm';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuditForm />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

describe('AuditForm', () => {
  it('renders new audit title for create mode', () => {
    renderPage();
    expect(screen.getByText('auditManagement.newAudit')).toBeInTheDocument();
  });

  it('renders the form subtitle', () => {
    renderPage();
    expect(screen.getByText('auditManagement.formSubtitle')).toBeInTheDocument();
  });

  it('renders workflow action buttons', () => {
    renderPage();
    expect(screen.getByText('auditManagement.saveAsDraft')).toBeInTheDocument();
    expect(screen.getByText('auditManagement.submitForScheduling')).toBeInTheDocument();
    expect(screen.getByText('auditManagement.startExecution')).toBeInTheDocument();
  });

  it('renders section headers', () => {
    renderPage();
    expect(screen.getByText('auditManagement.basicInfo')).toBeInTheDocument();
    expect(screen.getByText('auditManagement.planningTeam')).toBeInTheDocument();
  });
});
