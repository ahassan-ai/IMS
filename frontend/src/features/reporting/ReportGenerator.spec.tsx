import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/reporting.service', () => ({
  reportingService: {
    getAuditSummary: vi.fn(),
    getClauseCompliance: vi.fn(),
    getNcrSummary: vi.fn(),
    getCapaSummary: vi.fn(),
    getAuditorPerformance: vi.fn(),
    getDepartmentPerformance: vi.fn(),
    getExecutiveSummary: vi.fn(),
    exportReport: vi.fn(),
  },
}));

window.matchMedia = window.matchMedia || vi.fn().mockImplementation(() => ({ matches: false, addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn() }));

import ReportGenerator from './ReportGenerator';

describe('ReportGenerator', () => {
  it('renders export report button', () => {
    render(
      <BrowserRouter>
        <ReportGenerator />
      </BrowserRouter>
    );
    expect(screen.getByText('reports.exportReport')).toBeInTheDocument();
  });

  it('renders preview report button', () => {
    render(
      <BrowserRouter>
        <ReportGenerator />
      </BrowserRouter>
    );
    expect(screen.getByText('reports.previewReport')).toBeInTheDocument();
  });

  it('renders generate button', () => {
    render(
      <BrowserRouter>
        <ReportGenerator />
      </BrowserRouter>
    );
    expect(screen.getByText('reports.generate')).toBeInTheDocument();
  });
});
