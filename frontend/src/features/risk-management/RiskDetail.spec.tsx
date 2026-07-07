import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import type { Risk } from '@/types';
import RiskDetail from './RiskDetail';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: Record<string, unknown>) => opts?.defaultValue?.toString() || key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

vi.mock('@/services/risk.service', () => ({
  riskService: { getById: vi.fn(), escalate: vi.fn() },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const { riskService } = await import('@/services/risk.service');

const mockRisk = {
  id: '1',
  title: 'Supply chain disruption',
  category: 'operational',
  riskLevel: 'high',
  riskScore: 15,
  likelihood: 3,
  impact: 5,
  status: 'open',
  description: 'Risk of material shortage',
  controlMeasures: [],
  escalations: [],
};

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/risks/1']}>
      <Routes>
        <Route path="/risks/:id" element={<RiskDetail />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('RiskDetail', () => {
  it('renders loading state initially', () => {
    vi.mocked(riskService.getById).mockReturnValue(new Promise(() => {}));
    renderPage();
    expect(screen.getByText(/common\.loading/i)).toBeInTheDocument();
  });

  it('renders risk title after loading', async () => {
    vi.mocked(riskService.getById).mockResolvedValue(mockRisk as unknown as Risk);
    renderPage();
    expect(await screen.findAllByText('Supply chain disruption')).toHaveLength(2);
  });

  it('shows edit button', async () => {
    vi.mocked(riskService.getById).mockResolvedValue(mockRisk as unknown as Risk);
    renderPage();
    expect(await screen.findByText(/common\.edit/i)).toBeInTheDocument();
  });

  it('renders risk score', async () => {
    vi.mocked(riskService.getById).mockResolvedValue(mockRisk as unknown as Risk);
    renderPage();
    expect(await screen.findByText('15')).toBeInTheDocument();
  });
});
