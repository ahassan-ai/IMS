import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import SearchPage from './SearchPage';
import { describe, it, expect, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}));

vi.mock('@/stores/uiStore', () => ({
  useUIStore: () => ({ direction: 'ltr' }),
}));

vi.mock('@/services/search.service', () => ({
  searchService: { search: vi.fn().mockResolvedValue({ results: [], total: 0, limit: 20 }), semanticSearch: vi.fn() },
}));

describe('SearchPage', () => {
  it('should render search input prompt when no query', () => {
    render(<MemoryRouter initialEntries={['/search']}><SearchPage /></MemoryRouter>);
    expect(screen.getByText('search.enterQuery')).toBeDefined();
  });

  it('should render ai search checkbox', () => {
    render(<MemoryRouter initialEntries={['/search']}><SearchPage /></MemoryRouter>);
    expect(screen.getByText('search.aiSearch')).toBeDefined();
  });
});
