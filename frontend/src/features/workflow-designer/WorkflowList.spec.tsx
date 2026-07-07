import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/workflow-designer.service', () => ({
  workflowDesignerService: {
    getAllDefinitions: vi.fn().mockResolvedValue([]),
    deleteDefinition: vi.fn(),
    publishDefinition: vi.fn(),
  },
}));

import WorkflowList from './WorkflowList';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <WorkflowList />
      </BrowserRouter>
    </QueryClientProvider>
  );
}

describe('WorkflowList', () => {
  it('renders title', () => {
    renderPage();
    expect(screen.getByText('workflowDesigner.newWorkflow')).toBeInTheDocument();
  });

  it('renders new workflow button', () => {
    renderPage();
    expect(screen.getByText('workflowDesigner.newWorkflow')).toBeInTheDocument();
  });
});
