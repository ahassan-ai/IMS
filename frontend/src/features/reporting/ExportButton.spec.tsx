import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

window.matchMedia = window.matchMedia || vi.fn().mockImplementation(() => ({ matches: false, addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() }));

import { ExportButton } from './ExportButton';

describe('ExportButton', () => {
  it('renders export button', () => {
    render(<ExportButton reportId="test-1" />);
    expect(screen.getByText('common.export')).toBeInTheDocument();
  });

  it('renders with custom className', () => {
    const { container } = render(<ExportButton reportId="test-2" className="custom" />);
    expect(container.querySelector('.custom')).toBeInTheDocument();
  });
});
