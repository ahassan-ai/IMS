import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import { ncrService } from '@/api/ncr.service';
import type { Ncr } from '@/types';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import { FindingCard } from '@/components/FindingCard';

export const NcrListScreen: React.FC<any> = ({ navigation }) => {
  const [ncrs, setNcrs] = useState<Ncr[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try { const r = await ncrService.getAll({ limit: '100' }); setNcrs(r.data); }
      catch { setNcrs([]); }
      finally { setLoading(false); }
    })();
  }, []);

  if (loading) return <LoadingIndicator message="Loading NCRs..." />;

  return (
    <FlatList
      style={styles.container}
      data={ncrs}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <FindingCard
          finding={{ ...item, severity: item.riskLevel, findingNumber: item.ncrNumber } as any}
          onPress={() => navigation.navigate('NcrDetail', { ncrId: item.id })}
        />
      )}
    />
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
});
