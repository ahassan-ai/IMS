import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import OhsIncidentDetail from './OhsIncidentDetail';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

const mockIncident = vi.hoisted(() => ({
  id: '1',
  incidentNumber: 'INC-2026-001',
  title: 'Slip and fall',
  description: 'Wet floor incident',
  incidentDate: '2026-06-15T00:00:00.000Z',
  incidentType: 'accident',
  severity: 'Minor',
  location: 'Cafeteria',
  status: 'reported' as const,
  investigations: [],
}));

vi.mock('@/services/ohs.service', () => ({
  ohsService: {
    getIncidentById: vi.fn(),
  },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const { ohsService } = await import('@/services/ohs.service');

function renderComp() {
  return render(
    <MemoryRouter initialEntries={['/ohs/incidents/1']}>
      <Routes>
        <Route path="/ohs/incidents/:id" element={<OhsIncidentDetail />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('OhsIncidentDetail', () => {
  it('renders loading state initially', () => {
    vi.mocked(ohsService.getIncidentById).mockReturnValueOnce(new Promise(() => {}));
    renderComp();
    expect(screen.getByText('common.loading')).toBeInTheDocument();
  });

  it('renders incident title after loading', async () => {
    vi.mocked(ohsService.getIncidentById).mockResolvedValue(mockIncident as any);
    renderComp();
    expect(await screen.findByRole('heading', { name: 'Slip and fall' })).toBeInTheDocument();
  });

  it('renders edit button after loading', async () => {
    vi.mocked(ohsService.getIncidentById).mockResolvedValue(mockIncident as any);
    renderComp();
    expect(await screen.findByText('common.edit')).toBeInTheDocument();
  });
});
