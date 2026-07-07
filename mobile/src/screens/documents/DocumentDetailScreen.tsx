import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { documentService } from '@/api/document.service';
import type { Document } from '@/types';
import { LoadingIndicator } from '@/components/LoadingIndicator';

export const DocumentDetailScreen: React.FC<any> = ({ route }) => {
  const { documentId } = route.params;
  const [doc, setDoc] = useState<Document | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try { setDoc(await documentService.getById(documentId)); }
      catch { Alert.alert('Error', 'Failed to load document'); }
      finally { setLoading(false); }
    })();
  }, [documentId]);

  if (loading) return <LoadingIndicator />;
  if (!doc) return <View><Text>Not found</Text></View>;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{doc.title}</Text>
        <Text style={styles.code}>{doc.documentNumber}</Text>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{doc.status}</Text>
        </View>
      </View>
      <View style={styles.section}>
        <Text style={styles.label}>Type</Text>
        <Text style={styles.value}>{doc.type}</Text>
        <Text style={styles.label}>Version</Text>
        <Text style={styles.value}>{doc.currentVersion}</Text>
        <Text style={styles.label}>Department</Text>
        <Text style={styles.value}>{doc.department?.name || 'N/A'}</Text>
        {doc.versions?.map((v) => (
          <View key={v.id} style={styles.versionRow}>
            <Text style={styles.versionText}>v{v.versionNumber}</Text>
            <Text style={styles.versionDate}>{v.createdAt}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { backgroundColor: '#FFF', padding: 16, paddingTop: 24 },
  title: { fontSize: 22, fontWeight: '700', color: '#111827', marginBottom: 4 },
  code: { fontSize: 13, fontWeight: '600', color: '#6B7280', marginBottom: 8 },
  badge: { alignSelf: 'flex-start', backgroundColor: '#3B82F6', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 16 },
  badgeText: { color: '#FFF', fontSize: 12, fontWeight: '600', textTransform: 'uppercase' },
  section: { backgroundColor: '#FFF', marginTop: 8, padding: 16 },
  label: { fontSize: 12, fontWeight: '600', color: '#9CA3AF', textTransform: 'uppercase', marginTop: 12 },
  value: { fontSize: 16, color: '#374151', marginTop: 4 },
  versionRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8, padding: 8, backgroundColor: '#F9FAFB', borderRadius: 8 },
  versionText: { fontWeight: '600', color: '#374151' },
  versionDate: { fontSize: 12, color: '#9CA3AF' },
});
