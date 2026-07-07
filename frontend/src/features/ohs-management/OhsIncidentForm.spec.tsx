import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

vi.mock('@/services/ohs.service', () => ({
  ohsService: { getIncidentById: vi.fn(), createIncident: vi.fn(), updateIncident: vi.fn() },
}));

vi.mock('@/services/department.service', () => ({
  departmentService: { getAll: vi.fn().mockResolvedValue([]) },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

import OhsIncidentForm from './OhsIncidentForm';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

const renderComp = () => render(
  <QueryClientProvider client={queryClient}>
    <BrowserRouter><OhsIncidentForm /></BrowserRouter>
  </QueryClientProvider>
);

describe('OhsIncidentForm', () => {
  it('renders new incident form heading', () => {
    renderComp();
    expect(screen.getByText('ohs.newIncident')).toBeInTheDocument();
  });

  it('renders save button', () => {
    renderComp();
    expect(screen.getByText('common.save')).toBeInTheDocument();
  });

  it('renders cancel button', () => {
    renderComp();
    expect(screen.getByText('common.cancel')).toBeInTheDocument();
  });
});
