import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' } }),
}));

beforeAll(() => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
});

import { QuickActions } from './QuickActions';

describe('QuickActions', () => {
  it('renders all 8 quick action buttons', () => {
    render(<QuickActions onAction={vi.fn()} />);
    expect(screen.getByText('ai.writeFinding')).toBeInTheDocument();
    expect(screen.getByText('ai.suggestClauses')).toBeInTheDocument();
    expect(screen.getByText('ai.generateNcr')).toBeInTheDocument();
    expect(screen.getByText('ai.rootCauseAnalysis')).toBeInTheDocument();
    expect(screen.getByText('ai.suggestCapa')).toBeInTheDocument();
    expect(screen.getByText('ai.predictRecurring')).toBeInTheDocument();
    expect(screen.getByText('ai.generateReport')).toBeInTheDocument();
    expect(screen.getByText('ai.identifyHighRisk')).toBeInTheDocument();
  });

  it('calls onAction when a button is clicked', () => {
    const onAction = vi.fn();
    render(<QuickActions onAction={onAction} />);
    screen.getByText('ai.writeFinding').click();
    expect(onAction).toHaveBeenCalledWith('writeFinding');
  });

  it('renders buttons with correct count', () => {
    const { container } = render(<QuickActions onAction={vi.fn()} />);
    const buttons = container.querySelectorAll('button');
    expect(buttons.length).toBe(12);
  });
});
