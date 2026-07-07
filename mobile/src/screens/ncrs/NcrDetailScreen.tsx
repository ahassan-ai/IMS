import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { ncrService } from '@/api/ncr.service';
import type { Ncr } from '@/types';
import { LoadingIndicator } from '@/components/LoadingIndicator';

export const NcrDetailScreen: React.FC<any> = ({ route, navigation }) => {
  const { ncrId } = route.params;
  const [ncr, setNcr] = useState<Ncr | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try { setNcr(await ncrService.getById(ncrId)); }
      catch { Alert.alert('Error', 'Failed to load NCR'); }
      finally { setLoading(false); }
    })();
  }, [ncrId]);

  if (loading) return <LoadingIndicator />;
  if (!ncr) return <View><Text>NCR not found</Text></View>;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.number}>{ncr.ncrNumber}</Text>
        <View style={[styles.badge, { backgroundColor: ncr.status === 'open' ? '#EF4444' : ncr.status === 'closed' ? '#10B981' : '#F59E0B' }]}>
          <Text style={styles.badgeText}>{ncr.status}</Text>
        </View>
      </View>
      <Text style={styles.description}>{ncr.description}</Text>
      <Text style={styles.detail}>Risk Level: {ncr.riskLevel}</Text>
      <Text style={styles.detail}>Due: {ncr.dueDate}</Text>
      {ncr.rootCause && <Text style={styles.detail}>Root Cause: {ncr.rootCause}</Text>}

      {ncr.electronicSignatureRequired && (
        <TouchableOpacity
          style={styles.signBtn}
          onPress={() => navigation.navigate('SignatureCapture', {
            sourceType: 'ncr',
            sourceId: ncr.id,
          })}
        >
          <Text style={styles.signBtnText}>Sign NCR</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#FFF', padding: 16, paddingTop: 24 },
  number: { fontSize: 20, fontWeight: '700', color: '#111827' },
  badge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 16 },
  badgeText: { color: '#FFF', fontSize: 12, fontWeight: '600', textTransform: 'uppercase' },
  description: { fontSize: 16, color: '#374151', padding: 16, backgroundColor: '#FFF', marginTop: 8, lineHeight: 24 },
  detail: { fontSize: 14, color: '#6B7280', paddingHorizontal: 16, paddingVertical: 4 },
  signBtn: { marginHorizontal: 16, marginTop: 24, backgroundColor: '#2563EB', borderRadius: 12, padding: 16, alignItems: 'center' },
  signBtnText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
});
