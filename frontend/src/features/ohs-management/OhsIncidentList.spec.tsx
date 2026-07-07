import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));

vi.mock('@/services/ohs.service', () => ({
  ohsService: {
    getIncidents: vi.fn().mockResolvedValue({ data: [], meta: { total: 0 } }),
    deleteIncident: vi.fn(),
    duplicateIncident: vi.fn(),
  },
}));

import OhsIncidentList from './OhsIncidentList';

function renderComp() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter><OhsIncidentList /></MemoryRouter>
    </QueryClientProvider>
  );
}

describe('OhsIncidentList', () => {
  it('renders new incident button', async () => {
    renderComp();
    expect(await screen.findByText('ohs.newIncident')).toBeInTheDocument();
  });

  it('renders export button', async () => {
    renderComp();
    expect(await screen.findByText('common.export')).toBeInTheDocument();
  });

  it('renders import button', async () => {
    renderComp();
    expect(await screen.findByText('common.import')).toBeInTheDocument();
  });
});
