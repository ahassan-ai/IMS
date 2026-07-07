import React, { act } from 'react';
import TestRenderer from 'react-test-renderer';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('renders title', () => {
    let renderer: ReturnType<typeof TestRenderer.create>;
    act(() => { renderer = TestRenderer.create(<EmptyState title="No items found" />); });
    const tree = renderer!.root;

    expect(tree.findByProps({ children: 'No items found' })).toBeTruthy();
  });

  it('renders message when provided', () => {
    let renderer: ReturnType<typeof TestRenderer.create>;
    act(() => { renderer = TestRenderer.create(<EmptyState title="No items" message="Try adjusting your filters" />); });
    const tree = renderer!.root;

    expect(tree.findByProps({ children: 'Try adjusting your filters' })).toBeTruthy();
  });

  it('does not render message when not provided', () => {
    let renderer: ReturnType<typeof TestRenderer.create>;
    act(() => { renderer = TestRenderer.create(<EmptyState title="No items" />); });
    const tree = renderer!.root;

    const allTexts = tree.findAllByType('Text' as any);
    const messageTexts = allTexts.filter(
      (n) => n.props.children === undefined || n.props.children === '',
    );
    const visibleTexts = allTexts.map((n) => n.props.children);
    expect(visibleTexts.filter(Boolean)).toEqual(['No items']);
  });
});
