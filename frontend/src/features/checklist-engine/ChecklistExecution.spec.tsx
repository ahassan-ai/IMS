import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import ChecklistExecution from './ChecklistExecution';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/services/checklist.service', () => ({
  checklistService: {
    getTemplateById: vi.fn().mockResolvedValue({ sections: [] }),
    submitBulkResponses: vi.fn().mockResolvedValue({}),
  },
}));

describe('ChecklistExecution', () => {
  it('should render heading', () => {
    render(<BrowserRouter><ChecklistExecution /></BrowserRouter>);
    expect(screen.getByText('checklist.executeChecklist')).toBeDefined();
  });

  it('should render submit button', () => {
    render(<BrowserRouter><ChecklistExecution /></BrowserRouter>);
    expect(screen.getByText('common.submit')).toBeDefined();
  });

  it('should render back button', () => {
    render(<BrowserRouter><ChecklistExecution /></BrowserRouter>);
    expect(screen.getByText('common.back')).toBeDefined();
  });
});
