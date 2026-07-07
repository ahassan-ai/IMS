import React from 'react';
import { View, Alert } from 'react-native';
import { BarcodeScanner } from '@/components/BarcodeScanner';
import { assetService } from '@/api/asset.service';
import { documentService } from '@/api/document.service';

export const ScanScreen: React.FC<any> = ({ navigation }) => {
  const handleBarcodeScanned = async (code: string) => {
    try {
      const asset = await assetService.getByBarcode(code);
      if (asset) {
        navigation.replace('AssetDetail', { assetId: asset.id });
        return;
      }
    } catch { /* try document */ }

    try {
      const doc = await documentService.getByBarcode(code);
      if (doc) {
        navigation.replace('DocumentDetail', { documentId: doc.id });
        return;
      }
    } catch { /* not found */ }

    Alert.alert(
      'Not Found',
      `No item found with barcode: ${code}`,
      [
        { text: 'Try Again', style: 'cancel' },
        { text: 'Search Documents', onPress: () => navigation.navigate('Documents') },
      ],
    );
  };

  return (
    <View style={{ flex: 1 }}>
      <BarcodeScanner
        onBarcodeScanned={handleBarcodeScanned}
        onClose={() => navigation.goBack()}
      />
    </View>
  );
};
