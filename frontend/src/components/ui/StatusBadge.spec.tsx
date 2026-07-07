import { render, screen } from '@testing-library/react';
import { StatusBadge } from './StatusBadge';
import { describe, it, expect } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { defaultValue?: string }) => opts?.defaultValue || key,
  }),
}));

describe('StatusBadge', () => {
  it('should render status for audit', () => {
    render(<StatusBadge status="planned" type="audit" />);
    expect(screen.getByText('planned')).toBeDefined();
  });

  it('should render status for finding', () => {
    render(<StatusBadge status="open" type="finding" />);
    expect(screen.getByText('open')).toBeDefined();
  });

  it('should render status for ncr', () => {
    render(<StatusBadge status="closed" type="ncr" />);
    expect(screen.getByText('closed')).toBeDefined();
  });

  it('should render status for capa', () => {
    render(<StatusBadge status="in_progress" type="capa" />);
    expect(screen.getByText('in progress')).toBeDefined();
  });
});
