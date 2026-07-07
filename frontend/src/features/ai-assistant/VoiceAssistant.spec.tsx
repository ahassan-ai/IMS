import { describe, it, expect, vi, beforeAll, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { language: 'en', changeLanguage: vi.fn(), dir: () => 'ltr' },
  }),
}));

vi.mock('react-hot-toast', () => ({
  default: { error: vi.fn(), success: vi.fn() },
  toast: { error: vi.fn(), success: vi.fn() },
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

  class MockSpeechRecognition {
    continuous = false;
    interimResults = false;
    lang = '';
    start = vi.fn();
    stop = vi.fn();
    onresult: ((event: any) => void) | null = null;
    onerror: ((event: any) => void) | null = null;
    onend: (() => void) | null = null;
  }

  window.SpeechRecognition = MockSpeechRecognition as any;

  window.speechSynthesis = {
    cancel: vi.fn(),
    speak: vi.fn(),
    getVoices: vi.fn().mockReturnValue([]),
    speaking: false,
    paused: false,
    pending: false,
    pause: vi.fn(),
    resume: vi.fn(),
    onvoiceschanged: null,
  } as any;

  window.SpeechSynthesisUtterance = vi.fn() as any;
});

beforeEach(() => {
  vi.clearAllMocks();
});

import { VoiceAssistant } from './VoiceAssistant';

describe('VoiceAssistant', () => {
  it('renders the component', () => {
    const { container } = render(
      <VoiceAssistant onTranscript={vi.fn()} isProcessing={false} />
    );
    expect(container.firstChild).toBeInTheDocument();
  });

  it('renders microphone button with correct title', () => {
    render(<VoiceAssistant onTranscript={vi.fn()} isProcessing={false} />);
    expect(screen.getByTitle('ai.startListening')).toBeInTheDocument();
  });

  it('does not show interim status text initially', () => {
    render(<VoiceAssistant onTranscript={vi.fn()} isProcessing={false} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons).toHaveLength(2);
    expect(screen.queryByTitle('ai.stopListening')).not.toBeInTheDocument();
  });
});
