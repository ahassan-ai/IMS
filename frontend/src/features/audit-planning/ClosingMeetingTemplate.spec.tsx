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
    getById: vi.fn().mockResolvedValue({ id: '1', closingMeeting: { meetingDate: '2025-06-02', attendees: 'Jane Smith', closingStatement: '', minutes: '' } }),
    updateMeeting: vi.fn(),
  },
}));

import ClosingMeetingTemplate from './ClosingMeetingTemplate';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/audit-planning/audit-123/closing-meeting']}>
      <Routes>
        <Route path="/audit-planning/:id/closing-meeting" element={<ClosingMeetingTemplate />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('ClosingMeetingTemplate', () => {
  it('renders the closing meeting title', async () => {
    renderPage();
    expect(await screen.findByText('auditPlanning.closingMeeting')).toBeInTheDocument();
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
    expect(await screen.findByText('auditPlanning.closingStatement')).toBeInTheDocument();
  });

  it('loads existing meeting data into form fields', async () => {
    renderPage();
    expect(await screen.findByDisplayValue('2025-06-02')).toBeInTheDocument();
    expect(await screen.findByDisplayValue('Jane Smith')).toBeInTheDocument();
  });
});
