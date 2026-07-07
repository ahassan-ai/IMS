import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/services/suggestion.service', () => ({
  suggestionService: { getById: vi.fn().mockResolvedValue({ id: '1', suggestionNumber: 'SUG-2026-001', title: 'Improve Process Efficiency', description: 'We should automate the review process', category: 'Efficiency', impact: 'high', status: 'under_review', reviewedById: 'user-1', reviewedBy: { id: 'user-1', fullName: 'John Doe' }, reviewDate: '2026-06-01', reviewNotes: 'Good suggestion', createdAt: '2026-01-15' }) },
}));

import SuggestionDetail from './SuggestionDetail';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/suggestions/1']}>
      <Routes>
        <Route path="/suggestions/:id" element={<SuggestionDetail />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('SuggestionDetail', () => {
  it('renders loading state initially', () => {
    renderPage();
    expect(screen.getByText('common.loading')).toBeInTheDocument();
  });

  it('renders suggestion title after load', async () => {
    renderPage();
    expect(await screen.findByRole('heading', { name: 'Improve Process Efficiency', level: 1 })).toBeInTheDocument();
  });

  it('renders back button after load', async () => {
    renderPage();
    expect(await screen.findByText('common.back')).toBeInTheDocument();
  });

  it('renders edit button after load', async () => {
    renderPage();
    expect(await screen.findByText('common.edit')).toBeInTheDocument();
  });

  it('renders suggestion number after load', async () => {
    renderPage();
    expect(await screen.findByText('SUG-2026-001')).toBeInTheDocument();
  });
});
