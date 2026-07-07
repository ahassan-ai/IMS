import React, { useEffect, useState, useCallback } from 'react';
import { View, FlatList, StyleSheet, TouchableOpacity, Text, RefreshControl } from 'react-native';
import { auditService } from '@/api/audit.service';
import type { Audit } from '@/types';
import { AuditCard } from '@/components/AuditCard';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import { EmptyState } from '@/components/EmptyState';

export const AuditListScreen: React.FC<any> = ({ navigation }) => {
  const [audits, setAudits] = useState<Audit[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchAudits = useCallback(async () => {
    try {
      const result = await auditService.getMyAudits({ limit: '50' });
      setAudits(result.data);
    } catch (_) {
      setAudits([]);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { fetchAudits(); }, [fetchAudits]);

  const onRefresh = () => { setRefreshing(true); fetchAudits(); };

  if (loading) return <LoadingIndicator message="Loading audits..." />;

  return (
    <View style={styles.container}>
      <FlatList
        data={audits}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <AuditCard audit={item} onPress={(a) => navigation.navigate('AuditDetail', { auditId: a.id })} />
        )}
        ListEmptyComponent={<EmptyState title="No Audits" message="You have no assigned audits yet" />}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={audits.length === 0 ? { flex: 1 } : { paddingVertical: 8 }}
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('Scan')}
      >
        <Text style={styles.fabText}>Scan</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  fab: {
    position: 'absolute', bottom: 24, right: 24,
    backgroundColor: '#2563EB', width: 64, height: 64, borderRadius: 32,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#2563EB', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  fabText: { color: '#FFF', fontSize: 14, fontWeight: '700' },
});
