import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const { mockDepartments, mockPlan } = vi.hoisted(() => ({
  mockDepartments: [{ id: 'dept1', name: 'Engineering' }],
  mockPlan: { id: '1', planNumber: 'PLN-2026-001', title: 'Test Plan', description: '', departmentId: 'dept1', year: 2026, status: 'active', courses: [] },
}));

vi.mock('@/services/training.service', () => ({
  trainingService: { getPlanById: vi.fn().mockResolvedValue(mockPlan), createPlan: vi.fn(), updatePlan: vi.fn() },
}));

vi.mock('@/services/department.service', () => ({
  departmentService: { getAll: vi.fn().mockResolvedValue(mockDepartments) },
}));

import TrainingPlanForm from './TrainingPlanForm';

function renderPage(initialEntry = '/training/new') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route path="/training/new" element={<TrainingPlanForm />} />
          <Route path="/training/:id/edit" element={<TrainingPlanForm />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('TrainingPlanForm', () => {
  it('renders heading for new plan', () => {
    renderPage('/training/new');
    expect(screen.getByText('training.newPlan')).toBeInTheDocument();
  });

  it('renders heading for editing plan', () => {
    renderPage('/training/1/edit');
    expect(screen.getByText('training.editPlan')).toBeInTheDocument();
  });

  it('renders save button', () => {
    renderPage('/training/new');
    expect(screen.getByText('common.save')).toBeInTheDocument();
  });

  it('renders cancel button', () => {
    renderPage('/training/new');
    expect(screen.getByText('common.cancel')).toBeInTheDocument();
  });
});
