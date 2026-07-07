import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import OrganizationList from './OrganizationList';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' },
  }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const mockOrganizations = vi.hoisted(() => [
  { id: '1', name: 'Org Alpha', code: 'ALPHA', country: 'US', isActive: true },
  { id: '2', name: 'Org Beta', code: 'BETA', country: 'UK', isActive: false },
]);

vi.mock('@/services/organization.service', () => ({
  organizationService: {
    getAll: vi.fn().mockResolvedValue(mockOrganizations),
    delete: vi.fn().mockResolvedValue({}),
    duplicate: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock('@/components/ui/DataExportButton', () => ({
  DataExportButton: () => <button>common.export</button>,
}));

vi.mock('@/components/ui/ImportButton', () => ({
  ImportButton: () => <button>common.import</button>,
}));

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

function Wrapper({ children }: { children: React.ReactNode }) {
  return <BrowserRouter><QueryClientProvider client={queryClient}>{children}</QueryClientProvider></BrowserRouter>;
}

describe('OrganizationList', () => {
  beforeEach(() => {
    queryClient.clear();
  });

  it('should render new organization button', () => {
    render(<Wrapper><OrganizationList /></Wrapper>);
    expect(screen.getByText('organization.newOrganization')).toBeDefined();
  });

  it('should render export button', () => {
    render(<Wrapper><OrganizationList /></Wrapper>);
    expect(screen.getByText('common.export')).toBeDefined();
  });

  it('should render import button', () => {
    render(<Wrapper><OrganizationList /></Wrapper>);
    expect(screen.getByText('common.import')).toBeDefined();
  });

  it('should render organization data rows', async () => {
    render(<Wrapper><OrganizationList /></Wrapper>);
    expect((await screen.findAllByText('Org Alpha')).length).toBeGreaterThanOrEqual(1);
    expect((await screen.findAllByText('Org Beta')).length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('ALPHA').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('BETA').length).toBeGreaterThanOrEqual(1);
  });
});
