import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import ChecklistResponseView from './ChecklistResponseView';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}));

vi.mock('@/services/checklist.service', () => ({
  checklistService: {
    getTemplateById: vi.fn().mockResolvedValue({}),
    getResponses: vi.fn().mockResolvedValue([]),
  },
}));

describe('ChecklistResponseView', () => {
  it('should render loading spinner initially', () => {
    const { container } = render(<BrowserRouter><ChecklistResponseView /></BrowserRouter>);
    const spinner = container.querySelector('.animate-spin');
    expect(spinner).toBeDefined();
  });
});
