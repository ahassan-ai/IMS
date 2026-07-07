import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: Record<string, unknown>) => opts?.defaultValue?.toString() || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/risk.service', () => ({
  riskService: {
    getAll: vi.fn().mockResolvedValue({
      data: [
        { id: 'r1', title: 'Risk 1', likelihood: 5, impact: 5 },
        { id: 'r2', title: 'Risk 2', likelihood: 3, impact: 3 },
      ],
    }),
  },
}));

import RiskMatrix from './RiskMatrix';

describe('RiskMatrix', () => {
  it('renders likelihood and impact header', async () => {
    render(<BrowserRouter><RiskMatrix /></BrowserRouter>);
    expect(await screen.findByText(/risk\.likelihood/i)).toBeInTheDocument();
    expect(await screen.findByText(/risk\.impact/i)).toBeInTheDocument();
  });

  it('renders legend items', async () => {
    render(<BrowserRouter><RiskMatrix /></BrowserRouter>);
    expect(await screen.findByText(/Low/i)).toBeInTheDocument();
    expect(await screen.findByText(/Critical/i)).toBeInTheDocument();
  });

  it('shows risk count after loading', async () => {
    render(<BrowserRouter><RiskMatrix /></BrowserRouter>);
    expect(await screen.findByText(/risks mapped/i)).toBeInTheDocument();
  });
});
