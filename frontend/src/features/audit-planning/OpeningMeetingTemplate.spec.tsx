import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/services/audit.service', () => ({
  auditService: {
    getById: vi.fn().mockResolvedValue({ id: '1', openingMeeting: { meetingDate: '2025-06-01', attendees: 'John Doe', openingStatement: '', minutes: '' } }),
    updateMeeting: vi.fn(),
  },
}));

import OpeningMeetingTemplate from './OpeningMeetingTemplate';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/audit-planning/audit-123/opening-meeting']}>
      <Routes>
        <Route path="/audit-planning/:id/opening-meeting" element={<OpeningMeetingTemplate />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('OpeningMeetingTemplate', () => {
  it('renders the opening meeting title', async () => {
    renderPage();
    expect(await screen.findByText('auditPlanning.openingMeeting')).toBeInTheDocument();
  });

  it('renders back button', async () => {
    renderPage();
    expect(await screen.findByText('common.back')).toBeInTheDocument();
  });

  it('renders save button', async () => {
    renderPage();
    expect(await screen.findByText('common.save')).toBeInTheDocument();
  });

  it('renders form labels', async () => {
    renderPage();
    expect(await screen.findByText('auditPlanning.meetingDate')).toBeInTheDocument();
    expect(await screen.findByText('auditPlanning.attendees')).toBeInTheDocument();
    expect(await screen.findByText('auditPlanning.openingStatement')).toBeInTheDocument();
  });

  it('loads existing meeting data into form fields', async () => {
    renderPage();
    expect(await screen.findByDisplayValue('2025-06-01')).toBeInTheDocument();
    expect(await screen.findByDisplayValue('John Doe')).toBeInTheDocument();
  });
});
