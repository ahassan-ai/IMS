import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';

import { AuditStatusBadge } from './AuditStatusBadge';

describe('AuditStatusBadge', () => {
  it('renders with the given status', () => {
    render(<AuditStatusBadge status="planned" />);
    expect(screen.getByText('planned')).toBeInTheDocument();
  });

  it('renders with a different status', () => {
    render(<AuditStatusBadge status="completed" />);
    expect(screen.getByText('completed')).toBeInTheDocument();
  });

  it('applies custom className', () => {
    const { container } = render(<AuditStatusBadge status="in_progress" className="custom-class" />);
    expect(container.querySelector('.custom-class')).toBeTruthy();
  });
});
