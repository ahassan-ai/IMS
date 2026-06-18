import { render, screen, fireEvent } from '@testing-library/react';
import { Tabs } from './Tabs';
import { describe, it, expect, vi } from 'vitest';

const tabs = [
  { id: 'tab1', label: 'Tab One', content: <span>Content 1</span> },
  { id: 'tab2', label: 'Tab Two', content: <span>Content 2</span> },
  { id: 'tab3', label: 'Tab Three', content: <span>Content 3</span>, disabled: true },
];

describe('Tabs', () => {
  it('should render all tab labels', () => {
    render(<Tabs tabs={tabs} />);
    expect(screen.getByText('Tab One')).toBeDefined();
    expect(screen.getByText('Tab Two')).toBeDefined();
    expect(screen.getByText('Tab Three')).toBeDefined();
  });

  it('should show first tab content by default', () => {
    render(<Tabs tabs={tabs} />);
    expect(screen.getByText('Content 1')).toBeDefined();
  });

  it('should switch content on tab click', () => {
    render(<Tabs tabs={tabs} />);
    fireEvent.click(screen.getByText('Tab Two'));
    expect(screen.getByText('Content 2')).toBeDefined();
    expect(() => screen.getByText('Content 1')).toThrow();
  });

  it('should call onChange when tab changes', () => {
    const onChange = vi.fn();
    render(<Tabs tabs={tabs} onChange={onChange} />);
    fireEvent.click(screen.getByText('Tab Two'));
    expect(onChange).toHaveBeenCalledWith('tab2');
  });

  it('should respect defaultTab', () => {
    render(<Tabs tabs={tabs} defaultTab="tab2" />);
    expect(screen.getByText('Content 2')).toBeDefined();
  });

  it('should not switch to disabled tab', () => {
    render(<Tabs tabs={tabs} />);
    fireEvent.click(screen.getByText('Tab Three'));
    expect(screen.getByText('Content 1')).toBeDefined();
  });

  it('should render badges', () => {
    const tabsWithBadge = [
      { id: 'a', label: 'Tab A', content: <span>A</span>, badge: 5 },
    ];
    render(<Tabs tabs={tabsWithBadge} />);
    expect(screen.getByText('5')).toBeDefined();
  });
});
