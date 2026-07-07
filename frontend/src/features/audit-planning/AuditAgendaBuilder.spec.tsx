import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/services/audit.service', () => ({
  auditService: {
    getById: vi.fn().mockResolvedValue({ agendas: [] }),
    updateAgenda: vi.fn(),
    addAgenda: vi.fn(),
    removeAgenda: vi.fn(),
  },
}));

import AuditAgendaBuilder from './AuditAgendaBuilder';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/audit-planning/1/agenda']}>
        <Routes>
          <Route path="/audit-planning/:id/agenda" element={<AuditAgendaBuilder />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('AuditAgendaBuilder', () => {
  it('renders the agenda builder title', async () => {
    renderPage();
    expect(await screen.findByText('auditPlanning.agendaBuilder')).toBeInTheDocument();
  });

  it('renders back button', async () => {
    renderPage();
    expect(await screen.findByText('common.back')).toBeInTheDocument();
  });

  it('renders save button', async () => {
    renderPage();
    expect(await screen.findByText('common.save')).toBeInTheDocument();
  });

  it('renders drag to reorder hint', async () => {
    renderPage();
    expect(await screen.findByText('auditPlanning.dragToReorder')).toBeInTheDocument();
  });
});
