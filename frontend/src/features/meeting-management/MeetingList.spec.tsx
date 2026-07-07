import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

vi.mock('react-hot-toast', () => ({ default: { success: vi.fn(), error: vi.fn() } }));

vi.mock('@/services/meeting.service', () => ({
  meetingService: {
    getAll: vi.fn().mockResolvedValue({ data: [], meta: { total: 0, totalPages: 1 } }),
    delete: vi.fn(),
    duplicate: vi.fn(),
  },
}));

import MeetingList from './MeetingList';

function renderPage() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <MeetingList />
      </MemoryRouter>
    </QueryClientProvider>
  );
}

describe('MeetingList', () => {
  it('renders new meeting button', async () => {
    renderPage();
    expect(await screen.findByText('meeting.newMeeting')).toBeInTheDocument();
  });

  it('renders export button', async () => {
    renderPage();
    expect(await screen.findByText('common.export')).toBeInTheDocument();
  });

  it('renders import button', async () => {
    renderPage();
    expect(await screen.findByText('common.import')).toBeInTheDocument();
  });
});
