import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import ChecklistTemplateList from './ChecklistTemplateList';

const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });

function Wrapper({ children }: { children: React.ReactNode }) {
  return <MemoryRouter initialEntries={['/checklists']}><QueryClientProvider client={queryClient}>{children}</QueryClientProvider></MemoryRouter>;
}

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
    dir: () => 'ltr',
  }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/services/checklist.service', () => ({
  checklistService: {
    getAllTemplates: vi.fn().mockResolvedValue({ data: [{ id: '1', name: 'ISO 9001 Checklist', standard: { name: 'ISO 9001:2015' }, sections: 5, questions: 20, isActive: true }], meta: { total: 1 } }),
    deleteTemplate: vi.fn().mockResolvedValue({}),
  },
}));

describe('ChecklistTemplateList', () => {
  it('should render title', () => {
    render(<Wrapper><ChecklistTemplateList /></Wrapper>);
    expect(screen.getByText('nav.checklists')).toBeDefined();
  });

  it('should render new template button', () => {
    render(<Wrapper><ChecklistTemplateList /></Wrapper>);
    expect(screen.getByText('checklist.newTemplate')).toBeDefined();
  });

  it('should render table headers after load', async () => {
    render(<Wrapper><ChecklistTemplateList /></Wrapper>);
    const nameHeaders = await screen.findAllByText('checklist.templateName');
    expect(nameHeaders.length).toBeGreaterThanOrEqual(1);
    const standardHeaders = screen.getAllByText('checklist.standard');
    expect(standardHeaders.length).toBeGreaterThanOrEqual(1);
  });
});
