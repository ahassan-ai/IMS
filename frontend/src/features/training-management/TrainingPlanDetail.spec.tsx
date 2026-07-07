import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

const { mockGetPlanById, mockPlan } = vi.hoisted(() => ({
  mockGetPlanById: vi.fn(),
  mockPlan: {
    id: '1',
    planNumber: 'PLN-2026-001',
    title: 'Annual Fire Safety Training',
    year: 2026,
    status: 'active',
    departmentId: 'dept1',
    description: 'Test description',
    courses: [
      { title: 'Fire Safety Basics', status: 'completed', enrollmentsCount: 10 },
      { title: 'Advanced Firefighting', status: 'in_progress', enrollmentsCount: 5 },
    ],
  },
}));

vi.mock('@/services/training.service', () => ({
  trainingService: { getPlanById: mockGetPlanById },
}));

import TrainingPlanDetail from './TrainingPlanDetail';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/training/1']}>
      <Routes>
        <Route path="/training/:id" element={<TrainingPlanDetail />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('TrainingPlanDetail', () => {
  it('shows loading state initially', () => {
    mockGetPlanById.mockReturnValue(new Promise(() => {}));
    renderPage();
    expect(screen.getByText('common.loading')).toBeInTheDocument();
  });

  it('renders plan details after data is loaded', async () => {
    mockGetPlanById.mockResolvedValue(mockPlan);
    renderPage();
    expect(await screen.findByRole('heading', { level: 1, name: 'Annual Fire Safety Training' })).toBeInTheDocument();
    expect(screen.getByText('common.back')).toBeInTheDocument();
    expect(screen.getByText('common.edit')).toBeInTheDocument();
  });
});
