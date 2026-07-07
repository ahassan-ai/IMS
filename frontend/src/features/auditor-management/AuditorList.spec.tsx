import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import AuditorList from './AuditorList';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

function Wrapper({ children }: { children: React.ReactNode }) {
  return <BrowserRouter><QueryClientProvider client={queryClient}>{children}</QueryClientProvider></BrowserRouter>;
}

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' },
  }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/services/auditor.service', () => ({
  auditorService: {
    getAll: vi.fn().mockResolvedValue({ data: [{ id: '1', fullName: 'John Doe', email: 'john@test.com', type: 'internal', status: 'active' }], meta: { total: 1 } }),
    delete: vi.fn().mockResolvedValue({}),
  },
}));

describe('AuditorList', () => {
  it('should render export button', () => {
    render(<Wrapper><AuditorList /></Wrapper>);
    expect(screen.getByText('common.export')).toBeDefined();
  });

  it('should render new auditor button', () => {
    render(<Wrapper><AuditorList /></Wrapper>);
    expect(screen.getByText('auditor.newAuditor')).toBeDefined();
  });

  it('should render table headers after load', async () => {
    render(<Wrapper><AuditorList /></Wrapper>);
    expect(await screen.findAllByText('auditor.fullName')).toBeDefined();
    expect(screen.getAllByText('auditor.email').length).toBeGreaterThanOrEqual(1);
  });
});
