import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

vi.mock('@/services/workflow-designer.service', () => ({
  workflowDesignerService: {
    getDefinitionById: vi.fn(),
    saveWorkflow: vi.fn(),
    createDefinition: vi.fn(),
  },
}));

window.matchMedia = window.matchMedia || vi.fn().mockImplementation(() => ({ matches: false, addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() }));

import WorkflowDesigner from './WorkflowDesigner';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/workflows/new']}>
        <WorkflowDesigner />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('WorkflowDesigner', () => {
  it('renders new workflow heading', () => {
    renderPage();
    expect(screen.getByText('workflowDesigner.newWorkflow')).toBeInTheDocument();
  });

  it('renders settings button', () => {
    renderPage();
    expect(screen.getByText('common.settings')).toBeInTheDocument();
  });

  it('renders add stage button', () => {
    renderPage();
    expect(screen.getByText('workflowDesigner.addStage')).toBeInTheDocument();
  });

  it('renders save button', () => {
    renderPage();
    expect(screen.getByText('common.save')).toBeInTheDocument();
  });
});
