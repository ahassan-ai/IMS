import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import type { Finding } from '@/types';

interface Props {
  finding: Finding;
  onPress: (finding: Finding) => void;
}

const SEVERITY_COLORS: Record<string, string> = {
  critical: '#EF4444',
  major: '#F59E0B',
  minor: '#3B82F6',
  observation: '#6B7280',
};

const STATUS_COLORS: Record<string, string> = {
  open: '#EF4444',
  in_progress: '#F59E0B',
  closed: '#10B981',
};

export const FindingCard: React.FC<Props> = ({ finding, onPress }) => (
  <TouchableOpacity style={styles.card} onPress={() => onPress(finding)}>
    <View style={styles.header}>
      <Text style={styles.number}>{finding.findingNumber}</Text>
      <View style={styles.badges}>
        <View style={[styles.badge, { backgroundColor: SEVERITY_COLORS[finding.severity] || '#6B7280' }]}>
          <Text style={styles.badgeText}>{finding.severity}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: STATUS_COLORS[finding.status] || '#6B7280' }]}>
          <Text style={styles.badgeText}>{finding.status}</Text>
        </View>
      </View>
    </View>
    <Text style={styles.description} numberOfLines={2}>{finding.description}</Text>
    <View style={styles.footer}>
      <Text style={styles.date}>Due: {finding.dueDate}</Text>
      {finding.electronicSignatureRequired && (
        <Text style={styles.sigRequired}>Signature required</Text>
      )}
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF', borderRadius: 12, padding: 16,
    marginHorizontal: 16, marginVertical: 6,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 3, elevation: 2,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  number: { fontSize: 12, fontWeight: '600', color: '#6B7280' },
  badges: { flexDirection: 'row', gap: 4 },
  badge: { paddingHorizontal: 6, paddingVertical: 2, borderRadius: 10 },
  badgeText: { color: '#FFF', fontSize: 10, fontWeight: '600', textTransform: 'uppercase' },
  description: { fontSize: 14, color: '#374151', marginBottom: 8, lineHeight: 20 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  date: { fontSize: 12, color: '#9CA3AF' },
  sigRequired: { fontSize: 11, color: '#EF4444', fontWeight: '600' },
});
