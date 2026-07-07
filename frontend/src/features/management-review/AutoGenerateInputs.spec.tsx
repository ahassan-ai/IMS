import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AutoGenerateInputs } from './AutoGenerateInputs';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
    i18n: { language: 'en', changeLanguage: vi.fn() },
  }),
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

vi.mock('@/services/management-review.service', () => ({
  managementReviewService: {
    generateInputs: vi.fn().mockResolvedValue({ inputs: [] }),
  },
}));

describe('AutoGenerateInputs', () => {
  it('should render modal title', () => {
    render(<AutoGenerateInputs reviewId="1" onClose={vi.fn()} />);
    expect(screen.getByText('managementReview.autoGenerate')).toBeDefined();
  });

  it('should render generate button', () => {
    render(<AutoGenerateInputs reviewId="1" onClose={vi.fn()} />);
    const buttons = screen.getAllByText('managementReview.generateInputs');
    expect(buttons.length).toBeGreaterThanOrEqual(1);
  });

  it('should render close button', () => {
    render(<AutoGenerateInputs reviewId="1" onClose={vi.fn()} />);
    expect(screen.getByText('common.close')).toBeDefined();
  });
});
