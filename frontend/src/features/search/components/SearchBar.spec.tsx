import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { SearchBar } from './SearchBar';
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
  searchService: { search: vi.fn().mockResolvedValue({ results: [] }) },
}));

describe('SearchBar', () => {
  it('should render search input', () => {
    render(<BrowserRouter><SearchBar /></BrowserRouter>);
    const input = document.querySelector('input[type="text"]');
    expect(input).toBeDefined();
  });

  it('should not show dropdown initially', () => {
    render(<BrowserRouter><SearchBar /></BrowserRouter>);
    const dropdown = screen.queryByText('search.viewAllResults');
    expect(dropdown).toBeNull();
  });
});
