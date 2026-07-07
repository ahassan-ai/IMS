import React, { act } from 'react';
import TestRenderer from 'react-test-renderer';
import { TouchableOpacity } from 'react-native';
import { AuditCard } from './AuditCard';
import type { Audit } from '@/types';

const mockAudit: Audit = {
  id: '1',
  auditNumber: 'AUD-2025-001',
  auditType: 'Internal',
  title: 'QMS Internal Audit',
  scope: 'All departments',
  status: 'in_progress',
  scheduledStart: '2025-06-15',
  findings: [],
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

describe('AuditCard', () => {
  it('renders audit number and title', () => {
    const onPress = jest.fn();
    const tree = render(<AuditCard audit={mockAudit} onPress={onPress} />);

    expect(findText(tree, 'AUD-2025-001').length).toBeGreaterThanOrEqual(1);
    expect(findText(tree, 'QMS Internal Audit').length).toBeGreaterThanOrEqual(1);
  });

  it('renders status badge with formatted text', () => {
    const onPress = jest.fn();
    const tree = render(<AuditCard audit={mockAudit} onPress={onPress} />);

    expect(findText(tree, 'in progress').length).toBeGreaterThanOrEqual(1);
  });

  it('renders audit type', () => {
    const onPress = jest.fn();
    const tree = render(<AuditCard audit={mockAudit} onPress={onPress} />);

    expect(findText(tree, 'Internal').length).toBeGreaterThanOrEqual(1);
  });

  it('renders scope', () => {
    const onPress = jest.fn();
    const tree = render(<AuditCard audit={mockAudit} onPress={onPress} />);

    expect(findText(tree, 'All departments').length).toBeGreaterThanOrEqual(1);
  });

  it('renders scheduled date and finding count', () => {
    const onPress = jest.fn();
    const tree = render(<AuditCard audit={mockAudit} onPress={onPress} />);

    expect(findText(tree, '2025-06-15').length).toBeGreaterThanOrEqual(1);
    expect(findText(tree, '0 findings').length).toBeGreaterThanOrEqual(1);
  });

  it('calls onPress when pressed', () => {
    const onPress = jest.fn();
    const tree = render(<AuditCard audit={mockAudit} onPress={onPress} />);

    const touchable = tree.findByType(TouchableOpacity as any);
    act(() => touchable.props.onPress());

    expect(onPress).toHaveBeenCalledWith(mockAudit);
  });

  it('renders findings count from array length', () => {
    const auditWithFindings: Audit = {
      ...mockAudit,
      findings: [{ id: '1' }] as any,
    };
    const onPress = jest.fn();
    const tree = render(<AuditCard audit={auditWithFindings} onPress={onPress} />);

    expect(findText(tree, '1 findings').length).toBeGreaterThanOrEqual(1);
  });
});
