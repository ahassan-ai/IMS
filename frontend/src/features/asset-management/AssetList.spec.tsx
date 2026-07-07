import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/asset-management.service', () => ({
  assetManagementService: { getAssets: vi.fn().mockResolvedValue({ data: [], meta: { total: 0, page: 1, limit: 25, totalPages: 0 } }), deleteAsset: vi.fn() },
}));

import AssetList from './AssetList';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AssetList />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

describe('AssetList', () => {
  it('renders new asset button', () => {
    renderPage();
    expect(screen.getByText('assetManagement.newAsset')).toBeInTheDocument();
  });

  it('renders export button', () => {
    renderPage();
    expect(screen.getByText('common.export')).toBeInTheDocument();
  });

  it('renders import button', () => {
    renderPage();
    expect(screen.getByText('common.import')).toBeInTheDocument();
  });
});
