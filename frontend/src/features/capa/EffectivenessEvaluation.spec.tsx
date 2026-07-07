import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { EffectivenessEvaluation } from './EffectivenessEvaluation';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: Record<string, unknown>) => opts?.defaultValue?.toString() || key, i18n: { language: 'en', changeLanguage: vi.fn() } }),
}));

vi.mock('@/services/capa.service', () => ({
  capaService: { evaluateEffectiveness: vi.fn() },
}));

vi.mock('react-hot-toast', () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: false } },
});

describe('EffectivenessEvaluation', () => {
  it('renders evaluation criteria section', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <EffectivenessEvaluation capaId="1" />
      </QueryClientProvider>
    );
    expect(screen.getByText(/capa\.effectivenessCriteria/i)).toBeInTheDocument();
  });

  it('renders effectiveness rating label', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <EffectivenessEvaluation capaId="1" />
      </QueryClientProvider>
    );
    expect(screen.getByText(/capa\.effectivenessRating/i)).toBeInTheDocument();
  });

  it('renders all rating buttons', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <EffectivenessEvaluation capaId="1" />
      </QueryClientProvider>
    );
    expect(screen.getByText(/capa\.effectiveness\.highly_effective/i)).toBeInTheDocument();
    expect(screen.getByText(/capa\.effectiveness\.not_assessed/i)).toBeInTheDocument();
  });

  it('renders submit button', () => {
    render(
      <QueryClientProvider client={queryClient}>
        <EffectivenessEvaluation capaId="1" />
      </QueryClientProvider>
    );
    expect(screen.getByText(/common\.submit/i)).toBeInTheDocument();
  });
});
