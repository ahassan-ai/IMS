import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { findingService } from '@/api/finding.service';
import type { Finding } from '@/types';
import { LoadingIndicator } from '@/components/LoadingIndicator';

export const FindingDetailScreen: React.FC<any> = ({ route, navigation }) => {
  const { findingId } = route.params;
  const [finding, setFinding] = useState<Finding | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await findingService.getById(findingId);
        setFinding(data);
      } catch { Alert.alert('Error', 'Failed to load finding'); }
      finally { setLoading(false); }
    })();
  }, [findingId]);

  const handleClose = async () => {
    try {
      await findingService.close(findingId, { closedDate: new Date().toISOString() });
      setFinding((prev) => prev ? { ...prev, status: 'closed' } : prev);
      Alert.alert('Success', 'Finding closed');
    } catch { Alert.alert('Error', 'Failed to close finding'); }
  };

  if (loading) return <LoadingIndicator />;
  if (!finding) return <View><Text>Not found</Text></View>;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.badges}>
          <View style={[styles.badge, styles[`sev_${finding.severity}` as any] || {}]}>
            <Text style={styles.badgeText}>{finding.severity}</Text>
          </View>
          <View style={[styles.badge, styles[`sts_${finding.status}` as any] || {}]}>
            <Text style={styles.badgeText}>{finding.status}</Text>
          </View>
        </View>
        <Text style={styles.number}>{finding.findingNumber}</Text>
        <Text style={styles.description}>{finding.description}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Evidence</Text>
        <Text style={styles.value}>{finding.evidence || 'No evidence recorded'}</Text>
        <Text style={styles.label}>Due Date</Text>
        <Text style={styles.value}>{finding.dueDate}</Text>
        <Text style={styles.label}>Department</Text>
        <Text style={styles.value}>{finding.department?.name}</Text>
        {finding.electronicSignatureRequired && (
          <View style={styles.sigBanner}>
            <Text style={styles.sigBannerText}>Electronic signature required</Text>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        {finding.status === 'open' && (
          <TouchableOpacity style={styles.actionBtn} onPress={handleClose}>
            <Text style={styles.actionBtnText}>Close Finding</Text>
          </TouchableOpacity>
        )}
        {finding.electronicSignatureRequired && (
          <TouchableOpacity
            style={[styles.actionBtn, styles.actionBtnOutline]}
            onPress={() => navigation.navigate('SignatureCapture', {
              sourceType: 'finding',
              sourceId: finding.id,
            })}
          >
            <Text style={[styles.actionBtnText, styles.actionBtnOutlineText]}>Sign</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
};

const styles: any = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { backgroundColor: '#FFF', padding: 16, paddingTop: 24 },
  badges: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 12 },
  badgeText: { color: '#FFF', fontSize: 11, fontWeight: '600', textTransform: 'uppercase' },
  sev_critical: { backgroundColor: '#EF4444' },
  sev_major: { backgroundColor: '#F59E0B' },
  sev_minor: { backgroundColor: '#3B82F6' },
  sts_open: { backgroundColor: '#EF4444' },
  sts_in_progress: { backgroundColor: '#F59E0B' },
  sts_closed: { backgroundColor: '#10B981' },
  number: { fontSize: 13, fontWeight: '600', color: '#6B7280', marginBottom: 8 },
  description: { fontSize: 18, color: '#111827', lineHeight: 26 },
  section: { backgroundColor: '#FFF', marginTop: 8, padding: 16 },
  label: { fontSize: 12, fontWeight: '600', color: '#9CA3AF', textTransform: 'uppercase', marginTop: 12 },
  value: { fontSize: 16, color: '#374151', marginTop: 4 },
  sigBanner: {
    backgroundColor: '#FEF3C7', borderRadius: 8, padding: 12, marginTop: 16,
    borderLeftWidth: 4, borderLeftColor: '#F59E0B',
  },
  sigBannerText: { color: '#92400E', fontSize: 14, fontWeight: '600' },
  actions: { padding: 16, gap: 8 },
  actionBtn: { backgroundColor: '#2563EB', borderRadius: 8, padding: 14, alignItems: 'center' },
  actionBtnOutline: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#2563EB' },
  actionBtnText: { color: '#FFF', fontSize: 16, fontWeight: '600' },
  actionBtnOutlineText: { color: '#2563EB' },
});
