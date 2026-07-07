import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));

vi.mock('@/services/customer-satisfaction.service', () => ({
  customerSatisfactionService: {
    getSurveyById: vi.fn().mockResolvedValue({
      id: '1',
      surveyNumber: 'SURV-001',
      title: 'Test Survey',
      surveyType: 'Customer',
      startDate: '2026-06-01T00:00:00.000Z',
      endDate: '2026-06-30T00:00:00.000Z',
      status: 'active',
      responses: [],
      gapAnalyses: [],
      createdAt: '2026-06-01T00:00:00.000Z',
      updatedAt: '2026-06-01T00:00:00.000Z',
    }),
  },
}));

import SurveyDetail from './SurveyDetail';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/customer-satisfaction/1']}>
      <Routes>
        <Route path="/customer-satisfaction/:id" element={<SurveyDetail />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('SurveyDetail', () => {
  it('renders loading state initially', () => {
    renderPage();
    expect(screen.getByText('common.loading')).toBeInTheDocument();
  });

  it('renders survey number after loading', async () => {
    renderPage();
    expect(await screen.findByText('SURV-001')).toBeInTheDocument();
  });

  it('renders survey title after loading', async () => {
    renderPage();
    const titles = await screen.findAllByText('Test Survey');
    expect(titles.length).toBeGreaterThanOrEqual(1);
  });
});
