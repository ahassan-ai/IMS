import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TrainingRecordForm } from './TrainingRecordForm';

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

describe('TrainingRecordForm', () => {
  it('should render save button', () => {
    render(<TrainingRecordForm />);
    expect(screen.getByText('common.save')).toBeDefined();
  });

  it('should render training title input', () => {
    render(<TrainingRecordForm />);
    expect(screen.getByText('auditor.trainingTitle')).toBeDefined();
  });

  it('should render all required fields', () => {
    render(<TrainingRecordForm />);
    expect(screen.getByText('auditor.trainingProvider')).toBeDefined();
    expect(screen.getByText('auditor.trainingDate')).toBeDefined();
    expect(screen.getByText('auditor.expiryDate')).toBeDefined();
  });
});
