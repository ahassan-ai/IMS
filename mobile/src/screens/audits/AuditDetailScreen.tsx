import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { auditService } from '@/api/audit.service';
import { findingService } from '@/api/finding.service';
import type { Audit, Finding } from '@/types';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import { FindingCard } from '@/components/FindingCard';

export const AuditDetailScreen: React.FC<any> = ({ route, navigation }) => {
  const { auditId } = route.params;
  const [audit, setAudit] = useState<Audit | null>(null);
  const [findings, setFindings] = useState<Finding[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [auditData, findingsData] = await Promise.all([
          auditService.getById(auditId),
          findingService.getByAudit(auditId),
        ]);
        setAudit(auditData);
        setFindings(findingsData);
      } catch (err) {
        Alert.alert('Error', 'Failed to load audit details');
      } finally {
        setLoading(false);
      }
    })();
  }, [auditId]);

  const handleStatusChange = async (status: string) => {
    try {
      await auditService.updateStatus(auditId, status);
      setAudit((prev) => prev ? { ...prev, status } : prev);
    } catch { Alert.alert('Error', 'Failed to update status'); }
  };

  if (loading) return <LoadingIndicator message="Loading audit..." />;
  if (!audit) return <View><Text>Audit not found</Text></View>;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.auditNumber}>{audit.auditNumber}</Text>
        <Text style={styles.title}>{audit.title}</Text>
        <View style={[styles.badge, styles[`status_${audit.status}` as keyof typeof styles] || styles.status_unknown]}>
          <Text style={styles.badgeText}>{audit.status.replace('_', ' ')}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Details</Text>
        <Text style={styles.label}>Type</Text>
        <Text style={styles.value}>{audit.auditType}</Text>
        <Text style={styles.label}>Lead Auditor</Text>
        <Text style={styles.value}>{audit.leadAuditor?.firstName} {audit.leadAuditor?.lastName}</Text>
        <Text style={styles.label}>Scope</Text>
        <Text style={styles.value}>{audit.scope}</Text>
      </View>

      {audit.status !== 'completed' && (
        <View style={styles.actions}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionRow}>
            {audit.status === 'planned' && (
              <TouchableOpacity style={styles.actionBtn} onPress={() => handleStatusChange('in_progress')}>
                <Text style={styles.actionBtnText}>Start Audit</Text>
              </TouchableOpacity>
            )}
            {audit.status === 'in_progress' && (
              <TouchableOpacity style={styles.actionBtn} onPress={() => handleStatusChange('completed')}>
                <Text style={styles.actionBtnText}>Complete Audit</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={[styles.actionBtn, styles.actionBtnOutline]}
              onPress={() => navigation.navigate('CreateFinding', { auditId })}
            >
              <Text style={[styles.actionBtnText, styles.actionBtnOutlineText]}>Add Finding</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.actionBtnOutline]}
              onPress={() => navigation.navigate('Meeting', { auditId, meetingType: 'opening' })}
            >
              <Text style={[styles.actionBtnText, styles.actionBtnOutlineText]}>Opening Mtg</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.actionBtnOutline]}
              onPress={() => navigation.navigate('Meeting', { auditId, meetingType: 'closing' })}
            >
              <Text style={[styles.actionBtnText, styles.actionBtnOutlineText]}>Closing Mtg</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.actionBtnOutline]}
              onPress={() => navigation.navigate('Scan')}
            >
              <Text style={[styles.actionBtnText, styles.actionBtnOutlineText]}>Scan Barcode</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Findings ({findings.length})</Text>
        {findings.map((f) => (
          <FindingCard key={f.id} finding={f} onPress={(fn) => navigation.navigate('FindingDetail', { findingId: fn.id })} />
        ))}
      </View>
    </ScrollView>
  );
};

const styles: any = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { backgroundColor: '#FFF', padding: 16, paddingTop: 24 },
  auditNumber: { fontSize: 13, fontWeight: '600', color: '#6B7280' },
  title: { fontSize: 22, fontWeight: '700', color: '#111827', marginVertical: 4 },
  badge: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 16 },
  badgeText: { color: '#FFF', fontSize: 12, fontWeight: '600', textTransform: 'uppercase' },
  status_planned: { backgroundColor: '#F59E0B' },
  status_in_progress: { backgroundColor: '#3B82F6' },
  status_completed: { backgroundColor: '#10B981' },
  status_unknown: { backgroundColor: '#6B7280' },
  section: { backgroundColor: '#FFF', marginTop: 8, padding: 16 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 12 },
  label: { fontSize: 12, fontWeight: '600', color: '#9CA3AF', textTransform: 'uppercase', marginTop: 12 },
  value: { fontSize: 16, color: '#374151', marginTop: 4 },
  actions: { backgroundColor: '#FFF', marginTop: 8, padding: 16 },
  actionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actionBtn: {
    backgroundColor: '#2563EB', borderRadius: 8, paddingHorizontal: 16, paddingVertical: 10,
  },
  actionBtnOutline: {
    backgroundColor: 'transparent', borderWidth: 1, borderColor: '#2563EB',
  },
  actionBtnText: { color: '#FFF', fontSize: 14, fontWeight: '600' },
  actionBtnOutlineText: { color: '#2563EB' },
});
