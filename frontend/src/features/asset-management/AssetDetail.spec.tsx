import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
  toast: { success: vi.fn(), error: vi.fn() },
}));

const mockAsset = vi.hoisted(() => ({
  id: '1',
  assetNumber: 'AST-001',
  name: 'Test Asset',
  model: 'Model X',
  serialNumber: 'SN-123',
  category: 'Electronics',
  location: 'Lab A',
  purchaseDate: '2024-01-15',
  nextCalibrationDue: '2025-01-15',
  status: 'active',
  isActive: true,
  calibrations: [
    { id: 'c1', calibrationDate: '2024-06-01', calibratedBy: 'John', result: 'pass' },
  ],
  createdAt: '2024-01-01T00:00:00Z',
  updatedAt: '2024-01-02T00:00:00Z',
}));

vi.mock('@/services/asset-management.service', () => ({
  assetManagementService: { getAssetById: vi.fn().mockResolvedValue(mockAsset) },
}));

import AssetDetail from './AssetDetail';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/asset-management/1']}>
        <Routes>
          <Route path="/asset-management/:id" element={<AssetDetail />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('AssetDetail', () => {
  it('shows loading state initially', () => {
    renderPage();
    expect(screen.getByText('common.loading')).toBeInTheDocument();
  });

  it('renders asset number and data after load', async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText('AST-001')).toBeInTheDocument();
    });
    expect(screen.getAllByText('Test Asset').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Model X')).toBeInTheDocument();
    expect(screen.getByText('SN-123')).toBeInTheDocument();
    expect(screen.getByText('Lab A')).toBeInTheDocument();
  });

  it('navigates back when back button is clicked', async () => {
    renderPage();
    await waitFor(() => {
      expect(screen.getByText('AST-001')).toBeInTheDocument();
    });
    const backBtn = screen.getByText('common.back');
    await userEvent.click(backBtn);
    await waitFor(() => {
      expect(screen.queryByText('Test Asset')).not.toBeInTheDocument();
    });
  });
});
