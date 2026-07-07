import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import ChecklistTemplateBuilder from './ChecklistTemplateBuilder';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
    dir: () => 'ltr',
  }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/services/checklist.service', () => ({
  checklistService: {
    getTemplateById: vi.fn().mockResolvedValue({ sections: [] }),
    createTemplate: vi.fn().mockResolvedValue({}),
    updateTemplate: vi.fn().mockResolvedValue({}),
  },
}));

vi.mock('@/services/iso-standard.service', () => ({
  isoStandardService: {
    getAll: vi.fn().mockResolvedValue([]),
    getAllStandards: vi.fn().mockResolvedValue({ data: [] }),
  },
}));

describe('ChecklistTemplateBuilder', () => {
  it('should render new template heading', () => {
    render(<BrowserRouter><ChecklistTemplateBuilder /></BrowserRouter>);
    expect(screen.getByText('checklist.newTemplate')).toBeDefined();
  });

  it('should render save button', () => {
    render(<BrowserRouter><ChecklistTemplateBuilder /></BrowserRouter>);
    expect(screen.getByText('common.save')).toBeDefined();
  });

  it('should render template name input', () => {
    render(<BrowserRouter><ChecklistTemplateBuilder /></BrowserRouter>);
    expect(screen.getByText('checklist.templateName')).toBeDefined();
  });
});
