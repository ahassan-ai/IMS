import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Breadcrumb } from './Breadcrumb';
import { describe, it, expect, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
  }),
}));

vi.mock('@/stores/uiStore', () => ({
  useUIStore: () => ({ direction: 'ltr' }),
}));

describe('Breadcrumb', () => {
  it('should render home link', () => {
    render(<MemoryRouter initialEntries={['/dashboard']}><Breadcrumb /></MemoryRouter>);
    const homeLink = screen.getByLabelText('Breadcrumb').querySelector('a');
    expect(homeLink?.getAttribute('href')).toBe('/dashboard');
  });

  it('should render dashboard crumb', () => {
    render(<MemoryRouter initialEntries={['/dashboard']}><Breadcrumb /></MemoryRouter>);
    expect(screen.getByText('nav.dashboard')).toBeDefined();
  });

  it('should render nested crumbs', () => {
    render(<MemoryRouter initialEntries={['/audits/123']}><Breadcrumb /></MemoryRouter>);
    const crumbs = screen.getAllByText('nav.audits');
    expect(crumbs.length).toBe(2);
    expect(screen.getByText('nav.section.audit')).toBeDefined();
  });

  it('should return null for root path', () => {
    const { container } = render(<MemoryRouter initialEntries={['/']}><Breadcrumb /></MemoryRouter>);
    expect(container.querySelector('nav')).toBeNull();
  });
});
