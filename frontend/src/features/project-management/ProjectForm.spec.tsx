import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/project.service', () => ({
  projectService: { getById: vi.fn(), create: vi.fn(), update: vi.fn() },
}));
vi.mock('@/services/site.service', () => ({
  siteService: { getAll: vi.fn().mockResolvedValue([]) },
}));
vi.mock('@/services/department.service', () => ({
  departmentService: { getAll: vi.fn().mockResolvedValue([]) },
}));

window.matchMedia = window.matchMedia || vi.fn().mockImplementation(() => ({ matches: false, addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() }));

import ProjectForm from './ProjectForm';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/projects/new']}>
        <ProjectForm />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('ProjectForm', () => {
  it('renders new project heading', () => {
    renderPage();
    expect(screen.getByText('project.newProject')).toBeInTheDocument();
  });

  it('renders back button', () => {
    renderPage();
    expect(screen.getByText('common.back')).toBeInTheDocument();
  });

  it('renders save button', () => {
    renderPage();
    expect(screen.getByText('common.save')).toBeInTheDocument();
  });

});
