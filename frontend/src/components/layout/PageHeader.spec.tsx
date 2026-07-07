import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { PageHeader } from './PageHeader';
import { describe, it, expect, vi } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
  }),
}));

vi.mock('@/config/sitemap', () => ({
  getResolvedMeta: vi.fn(() => ({ label: 'Dashboard', subtitle: 'ims.subtitle.dashboard' })),
}));

describe('PageHeader', () => {
  it('renders title from meta when no title prop', () => {
    render(<MemoryRouter><PageHeader /></MemoryRouter>);
    expect(screen.getByText('Dashboard')).toBeTruthy();
  });

  it('renders title from prop', () => {
    render(<MemoryRouter><PageHeader title="Custom Title" /></MemoryRouter>);
    expect(screen.getByText('Custom Title')).toBeTruthy();
  });

  it('renders subtitle from meta', () => {
    render(<MemoryRouter><PageHeader /></MemoryRouter>);
    expect(screen.getByText('ims.subtitle.dashboard')).toBeTruthy();
  });

  it('renders subtitle from prop', () => {
    render(<MemoryRouter><PageHeader subtitle="Custom subtitle" /></MemoryRouter>);
    expect(screen.getByText('Custom subtitle')).toBeTruthy();
  });

  it('renders actions when provided', () => {
    render(<MemoryRouter><PageHeader actions={<button>Action</button>} /></MemoryRouter>);
    expect(screen.getByText('Action')).toBeTruthy();
  });

  it('does not render actions when not provided', () => {
    const { container } = render(<MemoryRouter><PageHeader /></MemoryRouter>);
    const actions = container.querySelector('.shrink-0');
    expect(actions).toBeNull();
  });

  it('renders children', () => {
    render(<MemoryRouter><PageHeader><span data-testid="child">content</span></PageHeader></MemoryRouter>);
    expect(screen.getByTestId('child')).toBeTruthy();
  });

  it('applies custom className', () => {
    const { container } = render(<MemoryRouter><PageHeader className="custom-class" /></MemoryRouter>);
    expect(container.firstChild?.className).toContain('custom-class');
  });
});
