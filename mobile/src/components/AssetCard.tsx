import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import type { Asset } from '@/types';

interface Props {
  asset: Asset;
  onPress: (asset: Asset) => void;
}

export const AssetCard: React.FC<Props> = ({ asset, onPress }) => (
  <TouchableOpacity style={styles.card} onPress={() => onPress(asset)}>
    <View style={styles.header}>
      <Text style={styles.name}>{asset.name}</Text>
      <Text style={styles.barcode}>{asset.barcode}</Text>
    </View>
    <Text style={styles.model}>{asset.model} - {asset.serialNumber}</Text>
    <View style={styles.footer}>
      <Text style={styles.location}>{asset.location}</Text>
      <Text style={styles.status}>{asset.status}</Text>
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFF', borderRadius: 12, padding: 16,
    marginHorizontal: 16, marginVertical: 6,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05, shadowRadius: 3, elevation: 2,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  name: { fontSize: 16, fontWeight: '700', color: '#111827', flex: 1 },
  barcode: { fontSize: 12, color: '#6B7280' },
  model: { fontSize: 13, color: '#6B7280', marginBottom: 8 },
  footer: { flexDirection: 'row', justifyContent: 'space-between' },
  location: { fontSize: 12, color: '#9CA3AF' },
  status: { fontSize: 12, color: '#3B82F6', fontWeight: '600' },
});
