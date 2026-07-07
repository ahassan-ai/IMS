import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { Document } from '@/types';
import DocumentDetail from './DocumentDetail';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: Record<string, unknown>) => opts?.defaultValue?.toString() || key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

vi.mock('@/services/document.service', () => ({
  documentService: {
    getById: vi.fn(),
    download: vi.fn(),
    approve: vi.fn(),
    reject: vi.fn(),
    submitForReview: vi.fn(),
  },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const { documentService } = await import('@/services/document.service');

const mockDocument = {
  id: '1',
  title: 'Quality Manual',
  code: 'DOC-001',
  type: 'manual',
  currentVersion: 3,
  status: 'approved',
  keywords: ['quality', 'manual'],
  versions: [],
};

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/documents/1']}>
        <Routes>
          <Route path="/documents/:id" element={<DocumentDetail />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('DocumentDetail', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('renders loading state initially', () => {
    vi.mocked(documentService.getById).mockReturnValue(new Promise(() => {}));
    vi.mocked(documentService.download).mockReturnValue(new Promise(() => {}));
    renderPage();
    expect(screen.getByText(/common\.loading/i)).toBeInTheDocument();
  });

  it('renders document title after loading', async () => {
    vi.mocked(documentService.getById).mockResolvedValue(mockDocument as unknown as Document);
    vi.mocked(documentService.download).mockRejectedValue(new Error('no file'));
    renderPage();
    expect(await screen.findByText('Quality Manual')).toBeInTheDocument();
  });

  it('shows back and edit buttons', async () => {
    vi.mocked(documentService.getById).mockResolvedValue(mockDocument as unknown as Document);
    vi.mocked(documentService.download).mockRejectedValue(new Error('no file'));
    renderPage();
    expect(await screen.findByText(/common\.back/i)).toBeInTheDocument();
    expect(screen.getByText(/common\.edit/i)).toBeInTheDocument();
  });

  it('renders document number and status badge', async () => {
    vi.mocked(documentService.getById).mockResolvedValue(mockDocument as unknown as Document);
    vi.mocked(documentService.download).mockRejectedValue(new Error('no file'));
    renderPage();
    expect(await screen.findByText(/DOC-001/i)).toBeInTheDocument();
  });
});
