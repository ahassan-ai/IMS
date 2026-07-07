import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { TopHeader } from './TopHeader';
import { describe, it, expect, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}));

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    user: { fullName: 'John Doe', email: 'john@example.com' },
    logout: vi.fn(),
  }),
}));

vi.mock('@/stores/uiStore', () => ({
  useUIStore: () => ({ theme: 'light', toggleTheme: vi.fn(), direction: 'ltr' }),
}));

vi.mock('@/stores/notificationStore', () => ({
  useNotificationStore: () => ({ unreadCount: 3 }),
}));

vi.mock('@/features/search/components/SearchBar', () => ({
  SearchBar: () => <div data-testid="mock-search-bar">Search</div>,
}));

describe('TopHeader', () => {
  it('should render user name and email', () => {
    render(<BrowserRouter><TopHeader onMenuClick={vi.fn()} /></BrowserRouter>);
    expect(screen.getByText('John Doe')).toBeDefined();
    expect(screen.getByText('john@example.com')).toBeDefined();
  });

  it('should render theme toggle button', () => {
    render(<BrowserRouter><TopHeader onMenuClick={vi.fn()} /></BrowserRouter>);
    const sunIcon = document.querySelector('.lucide-sun');
    expect(sunIcon).toBeDefined();
  });

  it('should render notification bell with badge', () => {
    render(<BrowserRouter><TopHeader onMenuClick={vi.fn()} /></BrowserRouter>);
    const bellIcon = document.querySelector('.lucide-bell');
    expect(bellIcon).toBeDefined();
    expect(screen.getByText('3')).toBeDefined();
  });

  it('should show language menu on click', () => {
    render(<BrowserRouter><TopHeader onMenuClick={vi.fn()} /></BrowserRouter>);
    const globeBtn = document.querySelector('.lucide-globe')?.closest('button');
    if (globeBtn) fireEvent.click(globeBtn);
    expect(screen.getByText('common.english')).toBeDefined();
    expect(screen.getByText('common.arabic')).toBeDefined();
  });

  it('should call onMenuClick when menu button clicked', () => {
    const onMenuClick = vi.fn();
    render(<BrowserRouter><TopHeader onMenuClick={onMenuClick} /></BrowserRouter>);
    const menuBtn = document.querySelector('.lucide-menu')?.closest('button');
    if (menuBtn) fireEvent.click(menuBtn);
    expect(onMenuClick).toHaveBeenCalledOnce();
  });

  it('should render search bar', () => {
    render(<BrowserRouter><TopHeader onMenuClick={vi.fn()} /></BrowserRouter>);
    expect(screen.getByTestId('mock-search-bar')).toBeDefined();
  });
});
