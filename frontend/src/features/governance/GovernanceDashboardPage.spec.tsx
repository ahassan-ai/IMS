import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/governance.service', () => ({
  governanceService: {
    getGovernanceKpis: vi.fn().mockResolvedValue({ governanceScore: 85, dimensions: { findings: { total: 12, closed: 8 } } }),
    getImsPerformance: vi.fn().mockResolvedValue({ auditStatusDistribution: [{ status: 'completed', count: 5 }] }),
    getPrivacySummary: vi.fn().mockResolvedValue({ complianceScore: 78, dataProcessingRecords: { active: 3, total: 5 }, consents: { granted: 10, total: 15 }, dataSubjectRequests: { open: 2, total: 8 }, privacyImpactAssessments: { approved: 4, total: 6 } }),
    getBlockchainInfo: vi.fn().mockResolvedValue({ totalAnchors: 100, anchoredCount: 80, chainIntegrity: 'verified' }),
  },
}));

import GovernanceDashboardPage from './GovernanceDashboardPage';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <GovernanceDashboardPage />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('GovernanceDashboardPage', () => {
  it('renders governance score', async () => {
    renderPage();
    expect(await screen.findByText('governance.dashboard')).toBeInTheDocument();
  });

  it('renders stat cards', async () => {
    renderPage();
    expect(await screen.findByText('governance.governanceScore')).toBeInTheDocument();
    expect(screen.getByText('governance.findings')).toBeInTheDocument();
    expect(screen.getByText('governance.digitalSignatures')).toBeInTheDocument();
    expect(screen.getByText('governance.blockchainAnchors')).toBeInTheDocument();
  });

  it('renders IMS dimensions section', async () => {
    renderPage();
    expect(await screen.findByText('governance.imsDimensions')).toBeInTheDocument();
  });

  it('renders compliance overview', async () => {
    renderPage();
    expect(await screen.findByText('governance.complianceOverview')).toBeInTheDocument();
  });

  it('renders audit status distribution', async () => {
    renderPage();
    expect(await screen.findByText('governance.auditStatus')).toBeInTheDocument();
  });
});
