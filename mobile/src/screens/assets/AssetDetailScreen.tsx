import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { assetService } from '@/api/asset.service';
import type { Asset } from '@/types';
import { LoadingIndicator } from '@/components/LoadingIndicator';

export const AssetDetailScreen: React.FC<any> = ({ route }) => {
  const { assetId } = route.params;
  const [asset, setAsset] = useState<Asset | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try { setAsset(await assetService.getById(assetId)); }
      catch { Alert.alert('Error', 'Failed to load asset'); }
      finally { setLoading(false); }
    })();
  }, [assetId]);

  if (loading) return <LoadingIndicator />;
  if (!asset) return <View><Text>Not found</Text></View>;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.name}>{asset.name}</Text>
        <Text style={styles.barcode}>Barcode: {asset.barcode}</Text>
      </View>
      <View style={styles.section}>
        <Text style={styles.label}>Model</Text>
        <Text style={styles.value}>{asset.model}</Text>
        <Text style={styles.label}>Serial Number</Text>
        <Text style={styles.value}>{asset.serialNumber}</Text>
        <Text style={styles.label}>Location</Text>
        <Text style={styles.value}>{asset.location}</Text>
        <Text style={styles.label}>Status</Text>
        <Text style={styles.value}>{asset.status}</Text>
        <Text style={styles.label}>Last Calibration</Text>
        <Text style={styles.value}>{asset.lastCalibrationDate}</Text>
        <Text style={styles.label}>Next Calibration</Text>
        <Text style={styles.value}>{asset.nextCalibrationDate}</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { backgroundColor: '#FFF', padding: 16, paddingTop: 24 },
  name: { fontSize: 22, fontWeight: '700', color: '#111827', marginBottom: 4 },
  barcode: { fontSize: 13, color: '#6B7280' },
  section: { backgroundColor: '#FFF', marginTop: 8, padding: 16 },
  label: { fontSize: 12, fontWeight: '600', color: '#9CA3AF', textTransform: 'uppercase', marginTop: 12 },
  value: { fontSize: 16, color: '#374151', marginTop: 4 },
});
