import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: Record<string, unknown>) => opts?.defaultValue?.toString() || key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

vi.mock('@/services/document.service', () => ({
  documentService: {
    getVersions: vi.fn().mockResolvedValue([
      { id: 'v3', versionNumber: 3, changeSummary: 'Updated scope to integrated management system\nAdded exclusions section', createdAt: '2025-06-10T12:00:00Z', createdBy: { firstName: 'Alice', lastName: 'Smith' } },
      { id: 'v2', versionNumber: 2, changeSummary: 'Minor formatting updates', createdAt: '2025-05-01T12:00:00Z', createdBy: { firstName: 'Bob', lastName: 'Jones' } },
      { id: 'v1', versionNumber: 1, changeSummary: 'Initial version', createdAt: '2025-04-01T12:00:00Z', createdBy: { firstName: 'Charlie', lastName: 'Brown' } },
    ]),
  },
}));

import VersionCompare from './VersionCompare';

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/documents/doc-123/versions']}>
      <Routes>
        <Route path="/documents/:id/versions" element={<VersionCompare />} />
      </Routes>
    </MemoryRouter>
  );
}

describe('VersionCompare', () => {
  it('renders version compare title after loading', async () => {
    renderPage();
    expect(await screen.findByText(/document\.versionCompare/i)).toBeInTheDocument();
  });

  it('renders old version and new version headings', async () => {
    renderPage();
    expect(await screen.findByText(/document\.oldVersion/i)).toBeInTheDocument();
    expect(await screen.findByText(/document\.newVersion/i)).toBeInTheDocument();
  });

  it('renders changes section', async () => {
    renderPage();
    expect(await screen.findByText(/document\.changes/i)).toBeInTheDocument();
  });

  it('shows change summary lines from API', async () => {
    renderPage();
    expect(await screen.findByText('Updated scope to integrated management system')).toBeInTheDocument();
    expect(await screen.findByText('Added exclusions section')).toBeInTheDocument();
  });
});
