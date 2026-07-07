import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AuditorDetail from './AuditorDetail';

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
    getById: vi.fn().mockResolvedValue({
      id: '1', fullName: 'John Doe', employeeId: 'EMP001', email: 'john@test.com',
      type: 'internal', status: 'active', auditCount: 5, departmentId: 'dept1',
      certifications: [], trainingRecords: [], competenceAreas: [],
    }),
    addTraining: vi.fn().mockResolvedValue({}),
    addCertification: vi.fn().mockResolvedValue({}),
    addCompetence: vi.fn().mockResolvedValue({}),
  },
}));

describe('AuditorDetail', () => {
  it('should render loading state initially', () => {
    render(<QueryClientProvider client={queryClient}><BrowserRouter><AuditorDetail /></BrowserRouter></QueryClientProvider>);
    expect(screen.getByText('common.loading')).toBeDefined();
  });
});
