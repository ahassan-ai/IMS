import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import OpportunityRegister from './OpportunityRegister';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: Record<string, unknown>) => opts?.defaultValue?.toString() || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('@/services/risk.service', () => ({
  riskService: { getOpportunities: vi.fn().mockResolvedValue([]) },
}));

describe('OpportunityRegister', () => {
  it('shows create button', () => {
    render(<BrowserRouter><OpportunityRegister /></BrowserRouter>);
    expect(screen.getByText('common.create')).toBeInTheDocument();
  });
});
