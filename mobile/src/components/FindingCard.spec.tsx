import React, { act } from 'react';
import TestRenderer from 'react-test-renderer';
import { TouchableOpacity } from 'react-native';
import { FindingCard } from './FindingCard';
import type { Finding } from '@/types';

const mockFinding: Finding = {
  id: '1',
  findingNumber: 'FND-2025-001',
  auditId: 'audit-1',
  description: 'Non-conformance in document control',
  severity: 'major',
  departmentId: 'dept-1',
  dueDate: '2025-07-01',
  status: 'open',
  createdAt: '2025-01-01T00:00:00Z',
  updatedAt: '2025-01-01T00:00:00Z',
};

function render(element: React.ReactElement) {
  let renderer: ReturnType<typeof TestRenderer.create>;
  act(() => { renderer = TestRenderer.create(element); });
  return renderer!.root;
}

function findText(root: ReturnType<typeof TestRenderer.create>['root'], text: string) {
  const all = root.findAllByType('Text' as any);
  return all.filter(n => {
    const c = n.props.children;
    return Array.isArray(c) ? c.join('') === text : String(c) === text;
  });
}

describe('FindingCard', () => {
  it('renders finding number', () => {
    const onPress = jest.fn();
    const tree = render(<FindingCard finding={mockFinding} onPress={onPress} />);

    expect(findText(tree, 'FND-2025-001').length).toBeGreaterThanOrEqual(1);
  });

  it('renders severity badge', () => {
    const onPress = jest.fn();
    const tree = render(<FindingCard finding={mockFinding} onPress={onPress} />);

    expect(findText(tree, 'major').length).toBeGreaterThanOrEqual(1);
  });

  it('renders status badge', () => {
    const onPress = jest.fn();
    const tree = render(<FindingCard finding={mockFinding} onPress={onPress} />);

    expect(findText(tree, 'open').length).toBeGreaterThanOrEqual(1);
  });

  it('renders description', () => {
    const onPress = jest.fn();
    const tree = render(<FindingCard finding={mockFinding} onPress={onPress} />);

    expect(findText(tree, 'Non-conformance in document control').length).toBeGreaterThanOrEqual(1);
  });

  it('renders due date', () => {
    const onPress = jest.fn();
    const tree = render(<FindingCard finding={mockFinding} onPress={onPress} />);

    expect(findText(tree, 'Due: 2025-07-01').length).toBeGreaterThanOrEqual(1);
  });

  it('shows signature required label when electronicSignatureRequired is true', () => {
    const findingWithSig: Finding = { ...mockFinding, electronicSignatureRequired: true };
    const onPress = jest.fn();
    const tree = render(<FindingCard finding={findingWithSig} onPress={onPress} />);

    expect(findText(tree, 'Signature required').length).toBeGreaterThanOrEqual(1);
  });

  it('does not show signature required label when false', () => {
    const onPress = jest.fn();
    const tree = render(<FindingCard finding={mockFinding} onPress={onPress} />);

    expect(findText(tree, 'Signature required')).toHaveLength(0);
  });

  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    const tree = render(<FindingCard finding={mockFinding} onPress={onPress} />);

    const touchable = tree.findByType(TouchableOpacity as any);
    act(() => touchable.props.onPress());

    expect(onPress).toHaveBeenCalledWith(mockFinding);
  });
});
