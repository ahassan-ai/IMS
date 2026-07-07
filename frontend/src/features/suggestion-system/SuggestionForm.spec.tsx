import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/services/suggestion.service', () => ({
  suggestionService: { getById: vi.fn().mockResolvedValue(null), create: vi.fn(), update: vi.fn() },
}));

vi.mock('@/services/department.service', () => ({
  departmentService: { getAll: vi.fn().mockResolvedValue([]) },
}));

import SuggestionForm from './SuggestionForm';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/suggestions/new']}>
        <SuggestionForm />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('SuggestionForm', () => {
  it('renders new suggestion heading', () => {
    renderPage();
    expect(screen.getByText('suggestion.newSuggestion')).toBeInTheDocument();
  });

  it('renders save button', () => {
    renderPage();
    expect(screen.getByText('common.save')).toBeInTheDocument();
  });

  it('renders cancel button', () => {
    renderPage();
    expect(screen.getByText('common.cancel')).toBeInTheDocument();
  });
});
