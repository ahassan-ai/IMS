import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AuditScheduleView from './AuditScheduleView';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}));

vi.mock('@/services/audit-program.service', () => ({
  auditProgramService: {
    getAll: vi.fn().mockResolvedValue({
      data: [{
        id: '1', name: 'Test Program', year: 2025,
        schedules: [{ id: 's1', month: 1, departmentId: 'dept1', department: { id: 'dept1', name: 'Engineering' } }],
      }],
    }),
  },
}));

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

function Wrapper({ children }: { children: React.ReactNode }) {
  return <MemoryRouter initialEntries={['/audit-programs/schedule']}><QueryClientProvider client={queryClient}>{children}</QueryClientProvider></MemoryRouter>;
}

describe('AuditScheduleView', () => {
  it('should render schedule view heading', async () => {
    render(<Wrapper><AuditScheduleView /></Wrapper>);
    expect(await screen.findByText('auditProgram.scheduleView')).toBeDefined();
  });

  it('should render new program button', () => {
    render(<Wrapper><AuditScheduleView /></Wrapper>);
    expect(screen.getByText('auditProgram.newProgram')).toBeDefined();
  });

  it('should render departments column', async () => {
    render(<Wrapper><AuditScheduleView /></Wrapper>);
    expect(await screen.findByText('auditProgram.departments')).toBeDefined();
  });
});
