import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { auditService } from '@/api/audit.service';
import { useAuthStore } from '@/store/authStore';
import type { Audit, AuditStats } from '@/types';
import { LoadingIndicator } from '@/components/LoadingIndicator';

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  planned: { label: 'Planned', color: '#92400E', bg: '#FEF3C7' },
  in_progress: { label: 'In Progress', color: '#1E40AF', bg: '#DBEAFE' },
  completed: { label: 'Completed', color: '#065F46', bg: '#D1FAE5' },
  cancelled: { label: 'Cancelled', color: '#991B1B', bg: '#FEE2E2' },
};

export const DashboardScreen: React.FC<any> = ({ navigation }) => {
  const user = useAuthStore((s) => s.user);
  const [stats, setStats] = useState<AuditStats | null>(null);
  const [recentAudits, setRecentAudits] = useState<Audit[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const [statsData, auditData] = await Promise.all([
        auditService.getStats(),
        auditService.getMyAudits({ limit: '5', sort: 'updatedAt', order: 'desc' }),
      ]);
      setStats(statsData);
      setRecentAudits(auditData.data || []);
    } catch { /* ignore */ }
    finally { setLoading(false); setRefreshing(false); }
  };

  useEffect(() => { fetchData(); }, []);

  const onRefresh = () => { setRefreshing(true); fetchData(); };

  if (loading) return <LoadingIndicator message="Loading dashboard..." />;

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.greeting}>
        <Text style={styles.greetingText}>
          مرحباً {user?.firstName || 'User'}
        </Text>
        <Text style={styles.greetingSub}>Field Auditor Dashboard</Text>
      </View>

      {stats && (
        <View style={styles.statsRow}>
          {Object.entries(STATUS_CONFIG).map(([key, cfg]) => (
            <View key={key} style={[styles.statCard, { backgroundColor: cfg.bg }]}>
              <Text style={[styles.statNumber, { color: cfg.color }]}>
                {stats.byStatus?.[key] || 0}
              </Text>
              <Text style={[styles.statLabel, { color: cfg.color }]}>{cfg.label}</Text>
            </View>
          ))}
        </View>
      )}

      {stats && (
        <View style={styles.summaryRow}>
          <View style={styles.summaryCard}>
            <Text style={styles.summaryNumber}>{stats.total || 0}</Text>
            <Text style={styles.summaryLabel}>Total Audits</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={[styles.summaryNumber, { color: '#F59E0B' }]}>
              {stats.upcoming || 0}
            </Text>
            <Text style={styles.summaryLabel}>Upcoming</Text>
          </View>
          <View style={styles.summaryCard}>
            <Text style={[styles.summaryNumber, { color: '#EF4444' }]}>
              {stats.overdue || 0}
            </Text>
            <Text style={styles.summaryLabel}>Overdue</Text>
          </View>
        </View>
      )}

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Recent Audits</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Audits')}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        </View>
        {recentAudits.map((audit) => (
          <TouchableOpacity
            key={audit.id}
            style={styles.recentCard}
            onPress={() => navigation.navigate('AuditDetail', { auditId: audit.id })}
          >
            <View style={styles.recentHeader}>
              <Text style={styles.recentTitle} numberOfLines={1}>{audit.title}</Text>
              <View style={[styles.recentBadge, { backgroundColor: STATUS_CONFIG[audit.status]?.bg || '#F3F4F6' }]}>
                <Text style={[styles.recentBadgeText, { color: STATUS_CONFIG[audit.status]?.color || '#374151' }]}>
                  {STATUS_CONFIG[audit.status]?.label || audit.status}
                </Text>
              </View>
            </View>
            <Text style={styles.recentType}>{audit.auditType}</Text>
            <Text style={styles.recentDate}>{audit.scheduledStart || audit.startDate}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.quickActions}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Scan')}
          >
            <Text style={styles.actionIcon}>⊞</Text>
            <Text style={styles.actionLabel}>Scan Barcode</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('CreateFinding', { auditId: '' })}
          >
            <Text style={styles.actionIcon}>+</Text>
            <Text style={styles.actionLabel}>New Finding</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.actionCard}
            onPress={() => navigation.navigate('Signatures')}
          >
            <Text style={styles.actionIcon}>✎</Text>
            <Text style={styles.actionLabel}>Signatures</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  greeting: { padding: 24, paddingTop: 48, backgroundColor: '#2563EB' },
  greetingText: { fontSize: 26, fontWeight: '800', color: '#FFF' },
  greetingSub: { fontSize: 14, color: '#BFDBFE', marginTop: 4 },
  statsRow: { flexDirection: 'row', paddingHorizontal: 16, marginTop: -20, gap: 8 },
  statCard: {
    flex: 1, borderRadius: 12, padding: 12, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  statNumber: { fontSize: 24, fontWeight: '800' },
  statLabel: { fontSize: 10, fontWeight: '600', marginTop: 2, textTransform: 'uppercase' },
  summaryRow: { flexDirection: 'row', padding: 16, gap: 8 },
  summaryCard: {
    flex: 1, backgroundColor: '#FFF', borderRadius: 12, padding: 16, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 3, elevation: 2,
  },
  summaryNumber: { fontSize: 28, fontWeight: '800', color: '#111827' },
  summaryLabel: { fontSize: 12, color: '#6B7280', marginTop: 4 },
  section: { paddingHorizontal: 16, marginTop: 8 },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#111827' },
  seeAll: { fontSize: 14, color: '#2563EB', fontWeight: '600' },
  recentCard: {
    backgroundColor: '#FFF', borderRadius: 12, padding: 14, marginBottom: 8,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 3, elevation: 2,
  },
  recentHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  recentTitle: { fontSize: 15, fontWeight: '600', color: '#111827', flex: 1, marginRight: 8 },
  recentBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 10 },
  recentBadgeText: { fontSize: 10, fontWeight: '600', textTransform: 'uppercase' },
  recentType: { fontSize: 13, color: '#6B7280', marginTop: 4 },
  recentDate: { fontSize: 12, color: '#9CA3AF', marginTop: 4 },
  quickActions: { padding: 16 },
  actionsRow: { flexDirection: 'row', gap: 8, marginTop: 12 },
  actionCard: {
    flex: 1, backgroundColor: '#FFF', borderRadius: 12, padding: 20, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 3, elevation: 2,
  },
  actionIcon: { fontSize: 28, color: '#2563EB', marginBottom: 8 },
  actionLabel: { fontSize: 12, fontWeight: '600', color: '#374151' },
});
