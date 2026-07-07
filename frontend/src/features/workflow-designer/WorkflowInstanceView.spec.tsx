import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

vi.mock('@/services/workflow-designer.service', () => ({
  workflowDesignerService: {
    getInstanceById: vi.fn().mockResolvedValue(null),
    executeTransition: vi.fn(),
    terminateInstance: vi.fn(),
  },
}));

window.matchMedia = window.matchMedia || vi.fn().mockImplementation(() => ({ matches: false, addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() }));

import WorkflowInstanceView from './WorkflowInstanceView';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/workflows/instances/123']}>
        <WorkflowInstanceView />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('WorkflowInstanceView', () => {
  it('shows not found when instance is null', async () => {
    renderPage();
    expect(await screen.findByText('common.notFound')).toBeInTheDocument();
  });
});
