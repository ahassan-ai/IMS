import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Ncr } from '@/types';
import NcrDetail from './NcrDetail';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: Record<string, unknown>) => opts?.defaultValue?.toString() || key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));
const mockNcr = vi.hoisted(() => ({
  id: '1',
  reference: 'NCR-2026-001',
  title: 'Calibration non-conformance',
  description: 'Device out of spec',
  severity: 'major',
  status: 'issued',
  department: { name: 'Production' },
  identifiedDate: '2026-06-01',
  dueDate: '2026-07-01',
}));

vi.mock('@/services/ncr.service', () => ({
  ncrService: {
    getById: vi.fn().mockResolvedValue(mockNcr as unknown as Ncr),
    submitInvestigation: vi.fn(),
    submitVerification: vi.fn(),
  },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const { ncrService } = await import('@/services/ncr.service');

function renderComp() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/ncrs/1']}>
        <Routes>
          <Route path="/ncrs/:id" element={<NcrDetail />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('NcrDetail', () => {
  it('renders loading spinner initially', () => {
    vi.mocked(ncrService.getById).mockReturnValueOnce(new Promise(() => {}));
    renderComp();
    expect(document.querySelector('.animate-spin')).toBeTruthy();
  });

  it('renders NCR reference after loading', async () => {
    renderComp();
    expect((await screen.findAllByText('NCR-2026-001')).length).toBeGreaterThan(0);
  });

  it('shows edit button', async () => {
    renderComp();
    expect(await screen.findByText(/common\.edit/i)).toBeInTheDocument();
  });

  it('renders NCR title', async () => {
    renderComp();
    expect(await screen.findByText('Calibration non-conformance')).toBeInTheDocument();
  });
});
