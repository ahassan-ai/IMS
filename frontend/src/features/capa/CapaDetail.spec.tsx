import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { CapaRecord } from '@/types';
import CapaDetail from './CapaDetail';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: Record<string, unknown>) => opts?.defaultValue?.toString() || key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

vi.mock('@/services/capa.service', () => ({
  capaService: { getById: vi.fn(), evaluateEffectiveness: vi.fn() },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const { capaService } = await import('@/services/capa.service');

const mockCapa = {
  id: '1',
  reference: 'CAPA-2026-001',
  title: 'Corrective action for calibration issue',
  description: 'Root cause analysis performed',
  type: 'corrective',
  status: 'open',
  rootCause: 'Insufficient training',
  actions: [],
};

function renderComp() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/capa/1']}>
        <Routes>
          <Route path="/capa/:id" element={<CapaDetail />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('CapaDetail', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('renders loading spinner initially', () => {
    vi.mocked(capaService.getById).mockReturnValue(new Promise(() => {}));
    renderComp();
    expect(document.querySelector('.animate-spin')).toBeTruthy();
  });

  it('renders CAPA reference after loading', async () => {
    vi.mocked(capaService.getById).mockResolvedValue(mockCapa as unknown as CapaRecord);
    renderComp();
    const refs = await screen.findAllByText('CAPA-2026-001');
    expect(refs.length).toBeGreaterThanOrEqual(1);
  });

  it('shows edit button', async () => {
    vi.mocked(capaService.getById).mockResolvedValue(mockCapa as unknown as CapaRecord);
    renderComp();
    expect(await screen.findByText(/common\.edit/i)).toBeInTheDocument();
  });

  it('renders CAPA title', async () => {
    vi.mocked(capaService.getById).mockResolvedValue(mockCapa as unknown as CapaRecord);
    renderComp();
    expect(await screen.findByText('Corrective action for calibration issue')).toBeInTheDocument();
  });
});
