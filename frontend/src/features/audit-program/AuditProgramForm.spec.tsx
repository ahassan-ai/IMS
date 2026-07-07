import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AuditProgramForm from './AuditProgramForm';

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

vi.mock('@/services/audit-program.service', () => ({
  auditProgramService: {
    getById: vi.fn().mockResolvedValue(null),
    create: vi.fn().mockResolvedValue({}),
    update: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock('@/services/api', () => ({
  default: { get: vi.fn().mockResolvedValue({ data: [] }) },
}));

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

function Wrapper({ children }: { children: React.ReactNode }) {
  return <BrowserRouter><QueryClientProvider client={queryClient}>{children}</QueryClientProvider></BrowserRouter>;
}

describe('AuditProgramForm', () => {
  it('should render new program heading', () => {
    render(<Wrapper><AuditProgramForm /></Wrapper>);
    expect(screen.getByText('auditProgram.newProgram')).toBeDefined();
  });

  it('should render save button', () => {
    render(<Wrapper><AuditProgramForm /></Wrapper>);
    expect(screen.getByText('common.save')).toBeDefined();
  });

  it('should render cancel button', () => {
    render(<Wrapper><AuditProgramForm /></Wrapper>);
    expect(screen.getByText('common.cancel')).toBeDefined();
  });

  it('should render departments section', () => {
    render(<Wrapper><AuditProgramForm /></Wrapper>);
    expect(screen.getByText('auditProgram.departments')).toBeDefined();
  });
});
