import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity } from 'react-native';
import { assetService } from '@/api/asset.service';
import type { Asset } from '@/types';
import { AssetCard } from '@/components/AssetCard';
import { LoadingIndicator } from '@/components/LoadingIndicator';

export const AssetListScreen: React.FC<any> = ({ navigation }) => {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try { const r = await assetService.getAll({ limit: '100' }); setAssets(r.data?.data || []); }
      catch { setAssets([]); }
      finally { setLoading(false); }
    })();
  }, []);

  if (loading) return <LoadingIndicator />;

  return (
    <View style={styles.container}>
      <FlatList
        data={assets}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <AssetCard asset={item} onPress={(a) => navigation.navigate('AssetDetail', { assetId: a.id })} />
        )}
      />
      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate('Scan')}>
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
