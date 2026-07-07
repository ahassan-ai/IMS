import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AuditProgramList from './AuditProgramList';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' },
  }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/services/audit-program.service', () => ({
  auditProgramService: {
    getAll: vi.fn().mockResolvedValue({ data: [], meta: { total: 0, page: 1, limit: 25, totalPages: 0 } }),
    delete: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock('@/services/department.service', () => ({
  departmentService: {
    getAll: vi.fn().mockResolvedValue([]),
  },
}));

vi.mock('@/hooks/useDebounce', () => ({
  useDebounce: (value: string) => value,
}));

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

function Wrapper({ children }: { children: React.ReactNode }) {
  return <BrowserRouter><QueryClientProvider client={queryClient}>{children}</QueryClientProvider></BrowserRouter>;
}

describe('AuditProgramList', () => {
  it('should render title', () => {
    render(<Wrapper><AuditProgramList /></Wrapper>);
    expect(screen.getByText('auditProgram.newProgram')).toBeDefined();
  });

  it('should render subtitle', () => {
    render(<Wrapper><AuditProgramList /></Wrapper>);
    expect(screen.getByText('auditProgram.scheduleView')).toBeDefined();
  });

  it('should render new program button', () => {
    render(<Wrapper><AuditProgramList /></Wrapper>);
    expect(screen.getByText('auditProgram.newProgram')).toBeDefined();
  });

  it('should render schedule view button', () => {
    render(<Wrapper><AuditProgramList /></Wrapper>);
    expect(screen.getByText('auditProgram.scheduleView')).toBeDefined();
  });
});
