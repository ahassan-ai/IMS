import { describe, it, expect, vi, beforeAll } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

vi.mock('@/services/ai.service', () => ({
  aiService: {
    chat: vi.fn(),
    writeFinding: vi.fn(),
    rootCauseAnalysis: vi.fn(),
    suggestCapa: vi.fn(),
    generateNcr: vi.fn(),
    suggestClauses: vi.fn(),
    predictRecurring: vi.fn(),
    generateReport: vi.fn(),
    identifyHighRiskDepts: vi.fn(),
  },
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

beforeEach(() => {
  Element.prototype.scrollIntoView = vi.fn();
});

import AiAssistant from './AiAssistant';

describe('AiAssistant', () => {
  it('renders the AI title', () => {
    render(<AiAssistant />);
    expect(screen.getByText('ai.title')).toBeInTheDocument();
  });

  it('renders the subtitle', () => {
    render(<AiAssistant />);
    expect(screen.getByText('ai.subtitle')).toBeInTheDocument();
  });

  it('renders the welcome message', () => {
    render(<AiAssistant />);
    expect(screen.getByText(/Hello! I'm your AI audit assistant/)).toBeInTheDocument();
  });

  it('renders the send button', () => {
    render(<AiAssistant />);
    expect(screen.getByText('ai.send')).toBeInTheDocument();
  });
});
