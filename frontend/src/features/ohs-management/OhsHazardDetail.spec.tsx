import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import OhsHazardDetail from './OhsHazardDetail';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

const mockHazard = vi.hoisted(() => ({
  id: '1',
  hazardNumber: 'HAZ-2026-001',
  title: 'Chemical spill risk',
  description: 'Storage area safety',
  riskLevel: 'high',
  location: 'Warehouse A',
  identificationDate: '2026-06-01T00:00:00.000Z',
  status: 'identified' as const,
  controlMeasures: 'Use PPE',
}));

vi.mock('@/services/ohs.service', () => ({
  ohsService: {
    getHazardById: vi.fn(),
  },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const { ohsService } = await import('@/services/ohs.service');

function renderComp() {
  return render(
    <MemoryRouter initialEntries={['/ohs/hazards/1']}>
      <Routes>
        <Route path="/ohs/hazards/:id" element={<OhsHazardDetail />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('OhsHazardDetail', () => {
  it('renders loading state initially', () => {
    vi.mocked(ohsService.getHazardById).mockReturnValueOnce(new Promise(() => {}));
    renderComp();
    expect(screen.getByText('common.loading')).toBeInTheDocument();
  });

  it('renders hazard title after loading', async () => {
    vi.mocked(ohsService.getHazardById).mockResolvedValue(mockHazard as any);
    renderComp();
    expect(await screen.findByRole('heading', { name: 'Chemical spill risk' })).toBeInTheDocument();
  });

  it('renders edit button after loading', async () => {
    vi.mocked(ohsService.getHazardById).mockResolvedValue(mockHazard as any);
    renderComp();
    expect(await screen.findByText('common.edit')).toBeInTheDocument();
  });
});
