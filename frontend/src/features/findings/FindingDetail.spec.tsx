import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Finding } from '@/types';
import FindingDetail from './FindingDetail';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: Record<string, unknown>) => opts?.defaultValue?.toString() || key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));
const mockFinding = vi.hoisted(() => ({
  id: '1',
  findingNumber: 'FND-2026-001',
  description: 'Calibration records missing',
  severity: 'major',
  status: 'open',
  department: { name: 'Production' },
  dueDate: '2026-07-01',
}));

vi.mock('@/services/finding.service', () => ({
  findingService: {
    getById: vi.fn().mockResolvedValue(mockFinding as unknown as Finding),
    close: vi.fn(),
  },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const { findingService } = await import('@/services/finding.service');

function renderComp() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/findings/1']}>
        <Routes>
          <Route path="/findings/:id" element={<FindingDetail />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('FindingDetail', () => {
  it('renders loading spinner initially', () => {
    vi.mocked(findingService.getById).mockReturnValueOnce(new Promise(() => {}));
    renderComp();
    expect(document.querySelector('.animate-spin')).toBeTruthy();
  });

  it('renders finding number after loading', async () => {
    renderComp();
    expect(await screen.findByRole('heading', { name: 'FND-2026-001', level: 1 })).toBeInTheDocument();
  });

  it('shows edit button', async () => {
    renderComp();
    expect(await screen.findByText(/common\.edit/i)).toBeInTheDocument();
  });

  it('shows close button when status is not closed', async () => {
    renderComp();
    expect(await screen.findByText(/findings\.close/i)).toBeInTheDocument();
  });
});
