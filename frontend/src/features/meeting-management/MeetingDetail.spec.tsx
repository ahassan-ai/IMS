import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));

vi.mock('@/services/meeting.service', () => ({
  meetingService: {
    getById: vi.fn().mockResolvedValue({ meetingNumber: 'MTG-001', title: 'Test Meeting', date: '2026-06-28', status: 'scheduled', meetingType: 'Quality', location: 'Room A', startTime: '09:00', endTime: '10:00', attendees: {}, minutes: [] }),
  },
}));

import MeetingDetail from './MeetingDetail';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/meetings/1']}>
      <Routes>
        <Route path="/meetings/:id" element={<MeetingDetail />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('MeetingDetail', () => {
  it('renders loading state initially', () => {
    renderPage();
    expect(screen.getByText('common.loading')).toBeInTheDocument();
  });

  it('renders meeting number after loading', async () => {
    renderPage();
    expect(await screen.findByText('MTG-001')).toBeInTheDocument();
  });

  it('renders meeting title after loading', async () => {
    renderPage();
    const titles = await screen.findAllByText('Test Meeting');
    expect(titles.length).toBeGreaterThanOrEqual(1);
  });

  it('renders detail tabs', async () => {
    renderPage();
    expect(await screen.findByText('common.details')).toBeInTheDocument();
    expect(await screen.findByText('meeting.minutes')).toBeInTheDocument();
  });
});
