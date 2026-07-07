import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

vi.mock('@/services/audit.service', () => ({
  auditService: {
    getById: vi.fn().mockResolvedValue({
      auditNumber: 'AUD-2026-001',
      startDate: '2026-07-01',
      endDate: '2026-07-02',
      department: { name: 'Engineering' },
      standard: 'ISO 9001:2015',
      scope: 'Quality management system audit',
      objectives: 'Verify compliance',
      criteria: 'ISO 9001:2015 requirements',
      auditors: [],
      leadAuditor: null,
    }),
  },
}));

import AuditPlanView from './AuditPlanView';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/audit-planning/1/plan']}>
        <Routes>
          <Route path="/audit-planning/:id/plan" element={<AuditPlanView />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('AuditPlanView', () => {
  it('renders the audit plan title', async () => {
    renderPage();
    expect(await screen.findByText('auditPlanning.auditPlan')).toBeInTheDocument();
  });

  it('renders back button', async () => {
    renderPage();
    expect(await screen.findByText('common.back')).toBeInTheDocument();
  });

  it('renders print and export buttons', async () => {
    renderPage();
    expect(await screen.findByText('common.print')).toBeInTheDocument();
    expect(await screen.findByText('common.export')).toBeInTheDocument();
  });

  it('renders department name from audit data', async () => {
    renderPage();
    expect(await screen.findByText('Engineering')).toBeInTheDocument();
  });
});
