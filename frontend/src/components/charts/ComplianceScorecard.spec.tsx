import { render, screen } from '@testing-library/react';
import { ComplianceScorecard } from './ComplianceScorecard';
import { describe, it, expect } from 'vitest';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
  }),
}));

describe('ComplianceScorecard', () => {
  it('should render score percentage', () => {
    render(<ComplianceScorecard score={85.3} />);
    expect(screen.getByText('85.3%')).toBeDefined();
  });

  it('should render with label', () => {
    render(<ComplianceScorecard score={75} label="ISO 9001" />);
    expect(screen.getByText('ISO 9001')).toBeDefined();
  });

  it('should render with small size', () => {
    const { container } = render(<ComplianceScorecard score={90} size="sm" />);
    expect(container.querySelector('.h-2')).toBeDefined();
  });

  it('should render with large size', () => {
    const { container } = render(<ComplianceScorecard score={50} size="lg" />);
    expect(container.querySelector('.h-4')).toBeDefined();
  });

  it('should apply custom className', () => {
    const { container } = render(<ComplianceScorecard score={60} className="custom-class" />);
    expect(container.querySelector('.custom-class')).toBeDefined();
  });
});
