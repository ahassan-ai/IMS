import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));

vi.mock('@/services/meeting.service', () => ({
  meetingService: {
    getById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
}));

vi.mock('@/services/department.service', () => ({
  departmentService: { getAll: vi.fn().mockResolvedValue({ data: [] }) },
}));

import MeetingForm from './MeetingForm';

function renderForm(route = '/meetings/new') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path="/meetings/new" element={<MeetingForm />} />
          <Route path="/meetings/:id/edit" element={<MeetingForm />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('MeetingForm', () => {
  it('renders form fields', () => {
    renderForm();
    expect(screen.getByText('common.save')).toBeInTheDocument();
  });

  it('renders cancel button', () => {
    renderForm();
    expect(screen.getByText('common.cancel')).toBeInTheDocument();
  });
});
