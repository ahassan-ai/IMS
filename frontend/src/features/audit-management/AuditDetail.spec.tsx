import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/services/audit.service', () => ({
  auditService: {
    getById: vi.fn().mockResolvedValue({ status: 'draft', title: 'Test Audit', auditNumber: 'AUD-2026-001', leadAuditor: { id: 'u1', firstName: 'John', lastName: 'Doe', email: '' }, auditors: [], agendas: [], findings: [], ncrs: [], risks: [], followUps: [], activityLogs: [], attachments: [], documents: [] }),
    updateStatus: vi.fn(),
    addActivityLog: vi.fn(),
  },
}));

vi.mock('@/services/checklist.service', () => ({
  checklistService: {
    getResponses: vi.fn().mockResolvedValue([]),
    getAllTemplates: vi.fn().mockResolvedValue([]),
  },
}));

import AuditDetail from './AuditDetail';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/audits/1']}>
        <Routes>
          <Route path="/audits/:id" element={<AuditDetail />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('AuditDetail', () => {
  it('renders the audit number after loading', async () => {
    renderPage();
    expect(await screen.findByText('AUD-2026-001')).toBeInTheDocument();
  });

  it('renders back button', async () => {
    renderPage();
    expect(await screen.findByText('common.back')).toBeInTheDocument();
  });

  it('renders the overview tab header', async () => {
    renderPage();
    expect(await screen.findByText('auditManagement.overview')).toBeInTheDocument();
  });

  it('renders tab navigation for checklist', async () => {
    renderPage();
    expect(await screen.findByText('auditManagement.checklist')).toBeInTheDocument();
  });
});
