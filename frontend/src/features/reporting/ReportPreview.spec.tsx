import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

vi.mock('@/services/reporting.service', () => ({
  reportingService: { exportReport: vi.fn() },
}));

window.matchMedia = window.matchMedia || vi.fn().mockImplementation(() => ({ matches: false, addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() }));

import ReportPreview from './ReportPreview';

describe('ReportPreview', () => {
  it('renders back button', () => {
    render(
      <BrowserRouter>
        <ReportPreview />
      </BrowserRouter>
    );
    expect(screen.getByText('common.back')).toBeInTheDocument();
  });

  it('renders no data message', () => {
    render(
      <BrowserRouter>
        <ReportPreview />
      </BrowserRouter>
    );
    expect(screen.getByText('reports.noData')).toBeInTheDocument();
  });

  it('renders print and export buttons', () => {
    render(
      <BrowserRouter>
        <ReportPreview />
      </BrowserRouter>
    );
    expect(screen.getByText('common.print')).toBeInTheDocument();
    expect(screen.getByText('reports.exportReport')).toBeInTheDocument();
  });
});
