import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { describe, it, expect, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => {
      const dict: Record<string, string> = {
        'app.shortName': 'IMS',
        'nav.section.overview': 'OVERVIEW',
        'nav.dashboard': 'Dashboard',
        'nav.section.audit': 'AUDIT',
        'nav.audits': 'Audits',
        'nav.settings': 'Settings',
      };
      return dict[key] || key;
    },
    i18n: { language: 'en' },
  }),
}));

vi.mock('@/stores/uiStore', () => ({
  useUIStore: () => ({ direction: 'ltr' }),
}));

describe('Sidebar', () => {
  it('should render app name when expanded', () => {
    render(<BrowserRouter><Sidebar collapsed={false} onToggle={vi.fn()} /></BrowserRouter>);
    expect(screen.getByText('IMS')).toBeDefined();
  });

  it('should render nav items', () => {
    render(<BrowserRouter><Sidebar collapsed={false} onToggle={vi.fn()} /></BrowserRouter>);
    expect(screen.getByText('Dashboard')).toBeDefined();
    expect(screen.getByText('Audits')).toBeDefined();
  });

  it('should call onToggle when toggle button clicked', () => {
    const onToggle = vi.fn();
    render(<BrowserRouter><Sidebar collapsed={false} onToggle={onToggle} /></BrowserRouter>);
    const buttons = screen.getAllByRole('button');
    const toggleBtn = buttons.find((b) => b.closest('.no-print'));
    if (toggleBtn) fireEvent.click(toggleBtn);
    expect(onToggle).toHaveBeenCalled();
  });

  it('should hide section titles when collapsed', () => {
    render(<BrowserRouter><Sidebar collapsed={true} onToggle={vi.fn()} /></BrowserRouter>);
    expect(screen.queryByText('OVERVIEW')).toBeNull();
  });
});
