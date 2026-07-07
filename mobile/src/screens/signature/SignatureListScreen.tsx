import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { signatureService } from '@/api/signature.service';
import { useAuthStore } from '@/store/authStore';
import type { DigitalSignature } from '@/types';
import { LoadingIndicator } from '@/components/LoadingIndicator';

export const SignatureListScreen: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const [signatures, setSignatures] = useState<DigitalSignature[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    (async () => {
      try {
        const findings = await signatureService.findBySource('finding', user.id);
        const ncrs = await signatureService.findBySource('ncr', user.id);
        setSignatures([...findings, ...ncrs]);
      } catch { setSignatures([]); }
      finally { setLoading(false); }
    })();
  }, [user]);

  if (loading) return <LoadingIndicator />;

  return (
    <FlatList
      style={styles.container}
      data={signatures}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <View style={styles.card}>
          <Text style={styles.type}>{item.sourceType}</Text>
          <Text style={styles.date}>{item.signedAt}</Text>
          <Text style={styles.typeLabel}>{item.signatureType}</Text>
        </View>
      )}
      ListEmptyComponent={
        <View style={styles.empty}>
          <Text style={styles.emptyTitle}>No Signatures</Text>
          <Text style={styles.emptyMsg}>You haven't signed any items yet</Text>
        </View>
      }
    />
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  card: {
    backgroundColor: '#FFF', borderRadius: 12, padding: 16,
    marginHorizontal: 16, marginVertical: 6,
  },
  type: { fontSize: 16, fontWeight: '700', color: '#111827', textTransform: 'capitalize' },
  date: { fontSize: 13, color: '#6B7280', marginTop: 4 },
  typeLabel: { fontSize: 12, color: '#3B82F6', marginTop: 4, textTransform: 'capitalize' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 80 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: '#374151' },
  emptyMsg: { fontSize: 14, color: '#9CA3AF', marginTop: 8 },
});
