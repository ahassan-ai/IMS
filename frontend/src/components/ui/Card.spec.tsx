import { render, screen } from '@testing-library/react';
import { Card } from './Card';
import { describe, it, expect } from 'vitest';

describe('Card', () => {
  it('should render title and subtitle', () => {
    render(<Card title="Test Title" subtitle="Test Subtitle" />);
    expect(screen.getByText('Test Title')).toBeDefined();
    expect(screen.getByText('Test Subtitle')).toBeDefined();
  });

  it('should render value', () => {
    render(<Card value="42" />);
    expect(screen.getByText('42')).toBeDefined();
  });

  it('should render children', () => {
    render(<Card><span>child content</span></Card>);
    expect(screen.getByText('child content')).toBeDefined();
  });

  it('should have button role when onClick provided', () => {
    render(<Card title="Clickable" onClick={() => {}} hoverable />);
    expect(screen.getByRole('button')).toBeDefined();
  });

  it('should render trend with positive value', () => {
    render(<Card title="Trend" trend={{ value: 15, label: 'vs last month', positive: true }} />);
    expect(screen.getByText('+15%')).toBeDefined();
    expect(screen.getByText('vs last month')).toBeDefined();
  });

  it('should render trend with negative value (no sign)', () => {
    render(<Card title="Trend" trend={{ value: 8, label: 'vs last month', positive: false }} />);
    expect(screen.getByText('8%')).toBeDefined();
  });
});
