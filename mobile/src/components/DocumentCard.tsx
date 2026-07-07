import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import type { Document } from '@/types';

interface Props {
  document: Document;
  onPress: (document: Document) => void;
}

const STATUS_COLORS: Record<string, string> = {
  draft: '#9CA3AF',
  review: '#F59E0B',
  approved: '#10B981',
  published: '#3B82F6',
  archived: '#6B7280',
};

export const DocumentCard: React.FC<Props> = ({ document, onPress }) => (
  <TouchableOpacity style={styles.card} onPress={() => onPress(document)}>
    <View style={styles.header}>
      <Text style={styles.code}>{document.documentNumber}</Text>
      <View style={[styles.badge, { backgroundColor: STATUS_COLORS[document.status] || '#6B7280' }]}>
        <Text style={styles.badgeText}>{document.status}</Text>
      </View>
    </View>
    <Text style={styles.title}>{document.title}</Text>
    <Text style={styles.type}>{document.type} v{document.currentVersion}</Text>
    <View style={styles.footer}>
      <Text style={styles.date}>{document.lastModifiedDate}</Text>
      {document.department && (
        <Text style={styles.dept}>{document.department.name}</Text>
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
  code: { fontSize: 12, fontWeight: '600', color: '#6B7280' },
  badge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 12 },
  badgeText: { color: '#FFF', fontSize: 10, fontWeight: '600', textTransform: 'uppercase' },
  title: { fontSize: 16, fontWeight: '700', color: '#111827', marginBottom: 4 },
  type: { fontSize: 13, color: '#6B7280', marginBottom: 8 },
  footer: { flexDirection: 'row', justifyContent: 'space-between' },
  date: { fontSize: 12, color: '#9CA3AF' },
  dept: { fontSize: 12, color: '#9CA3AF' },
});
