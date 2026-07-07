import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import type { Audit } from '@/types';

interface Props {
  audit: Audit;
  onPress: (audit: Audit) => void;
}

const STATUS_COLORS: Record<string, string> = {
  planned: '#F59E0B',
  in_progress: '#3B82F6',
  completed: '#10B981',
  cancelled: '#EF4444',
  pending: '#8B5CF6',
};

export const AuditCard: React.FC<Props> = ({ audit, onPress }) => (
  <TouchableOpacity style={styles.card} onPress={() => onPress(audit)}>
    <View style={styles.header}>
      <Text style={styles.auditNumber}>{audit.auditNumber}</Text>
      <View style={[styles.badge, { backgroundColor: STATUS_COLORS[audit.status] || '#6B7280' }]}>
        <Text style={styles.badgeText}>{audit.status.replace('_', ' ')}</Text>
      </View>
    </View>
    <Text style={styles.title}>{audit.title}</Text>
    <Text style={styles.type}>{audit.auditType}</Text>
    <Text style={styles.scope} numberOfLines={2}>{audit.scope}</Text>
    <View style={styles.footer}>
      <Text style={styles.date}>{audit.scheduledStart || audit.startDate}</Text>
      <Text style={styles.findings}>
        {audit.findings?.length || 0} findings
      </Text>
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  auditNumber: { fontSize: 12, fontWeight: '600', color: '#6B7280' },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 },
  badgeText: { color: '#FFF', fontSize: 10, fontWeight: '600', textTransform: 'uppercase' },
  title: { fontSize: 16, fontWeight: '700', color: '#111827', marginBottom: 4 },
  type: { fontSize: 13, color: '#3B82F6', marginBottom: 4 },
  scope: { fontSize: 13, color: '#6B7280', marginBottom: 8, lineHeight: 18 },
  footer: { flexDirection: 'row', justifyContent: 'space-between' },
  date: { fontSize: 12, color: '#9CA3AF' },
  findings: { fontSize: 12, color: '#9CA3AF' },
});
