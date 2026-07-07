import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/asset-management.service', () => ({
  assetManagementService: { getAssetById: vi.fn().mockResolvedValue(null), createAsset: vi.fn(), updateAsset: vi.fn() },
}));

vi.mock('@/services/department.service', () => ({
  departmentService: { getAll: vi.fn().mockResolvedValue([]) },
}));

import AssetForm from './AssetForm';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AssetForm />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

describe('AssetForm', () => {
  it('renders form title for new asset', () => {
    renderPage();
    expect(screen.getByText('asset.newAsset')).toBeInTheDocument();
  });

  it('renders name field', () => {
    renderPage();
    expect(screen.getByText('asset.name')).toBeInTheDocument();
  });
});
