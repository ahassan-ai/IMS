import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl } from 'react-native';
import { findingService } from '@/api/finding.service';
import type { Finding } from '@/types';
import { FindingCard } from '@/components/FindingCard';
import { LoadingIndicator } from '@/components/LoadingIndicator';

export const FindingListScreen: React.FC<any> = ({ navigation }) => {
  const [findings, setFindings] = useState<Finding[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const result = await findingService.getAll({ limit: '100' });
        setFindings(result.data);
      } catch (_) { setFindings([]); }
      finally { setLoading(false); }
    })();
  }, []);

  if (loading) return <LoadingIndicator message="Loading findings..." />;

  return (
    <FlatList
      style={styles.container}
      data={findings}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <FindingCard finding={item} onPress={(f) => navigation.navigate('FindingDetail', { findingId: f.id })} />
      )}
    />
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
});
