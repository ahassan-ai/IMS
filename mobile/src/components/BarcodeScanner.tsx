import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';

interface BarcodeScannerProps {
  onBarcodeScanned: (data: string) => void;
  onClose: () => void;
}

export const BarcodeScanner: React.FC<BarcodeScannerProps> = ({
  onBarcodeScanned,
  onClose,
}) => {
  const [manualCode, setManualCode] = useState('');
  const [scanned, setScanned] = useState(false);
  const inputRef = useRef<TextInput>(null);

  useEffect(() => {
    const timer = setTimeout(() => inputRef.current?.focus(), 500);
    return () => clearTimeout(timer);
  }, []);

  const handleManualSubmit = () => {
    const code = manualCode.trim();
    if (code && !scanned) {
      setScanned(true);
      onBarcodeScanned(code);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Scan Barcode</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.viewfinder}>
        <Text style={styles.viewfinderIcon}>⊞</Text>
        <Text style={styles.placeholder}>Camera viewfinder</Text>
        <Text style={styles.hint}>
          Requires react-native-camera-kit or react-native-vision-camera
        </Text>
        <View style={styles.cornerTL} /><View style={styles.cornerTR} />
        <View style={styles.cornerBL} /><View style={styles.cornerBR} />
      </View>

      <View style={styles.manualSection}>
        <Text style={styles.manualLabel}>Or enter barcode manually:</Text>
        <View style={styles.inputRow}>
          <TextInput
            ref={inputRef}
            style={styles.input}
            placeholder="Type barcode..."
            placeholderTextColor="#6B7280"
            value={manualCode}
            onChangeText={setManualCode}
            onSubmitEditing={handleManualSubmit}
            autoCapitalize="characters"
            returnKeyType="search"
          />
          <TouchableOpacity
            style={[styles.submitBtn, !manualCode.trim() && styles.submitBtnDisabled]}
            onPress={handleManualSubmit}
            disabled={!manualCode.trim()}
          >
            <Text style={[styles.submitText, !manualCode.trim() && styles.submitTextDisabled]}>
              بحث
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 48,
    paddingBottom: 16,
  },
  title: { color: '#FFF', fontSize: 20, fontWeight: '700' },
  closeBtn: { padding: 8 },
  closeText: { color: '#FFF', fontSize: 24, fontWeight: '700' },
  viewfinder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    margin: 32,
    borderRadius: 16,
  },
  viewfinderIcon: { color: '#374151', fontSize: 64, marginBottom: 16 },
  placeholder: { color: '#9CA3AF', fontSize: 16, fontWeight: '600', marginBottom: 8 },
  hint: { color: '#6B7280', fontSize: 12, textAlign: 'center', paddingHorizontal: 32 },
  cornerTL: {
    position: 'absolute', top: -2, left: -2,
    width: 24, height: 24,
    borderTopWidth: 4, borderLeftWidth: 4,
    borderColor: '#60A5FA', borderTopLeftRadius: 16,
  },
  cornerTR: {
    position: 'absolute', top: -2, right: -2,
    width: 24, height: 24,
    borderTopWidth: 4, borderRightWidth: 4,
    borderColor: '#60A5FA', borderTopRightRadius: 16,
  },
  cornerBL: {
    position: 'absolute', bottom: -2, left: -2,
    width: 24, height: 24,
    borderBottomWidth: 4, borderLeftWidth: 4,
    borderColor: '#60A5FA', borderBottomLeftRadius: 16,
  },
  cornerBR: {
    position: 'absolute', bottom: -2, right: -2,
    width: 24, height: 24,
    borderBottomWidth: 4, borderRightWidth: 4,
    borderColor: '#60A5FA', borderBottomRightRadius: 16,
  },
  manualSection: { padding: 24, paddingBottom: 48 },
  manualLabel: { color: '#9CA3AF', fontSize: 14, marginBottom: 8 },
  inputRow: { flexDirection: 'row', gap: 8 },
  input: {
    flex: 1,
    backgroundColor: '#1F2937',
    borderRadius: 8,
    padding: 14,
    fontSize: 18,
    color: '#FFF',
    borderWidth: 1,
    borderColor: '#374151',
    letterSpacing: 2,
  },
  submitBtn: {
    backgroundColor: '#2563EB',
    borderRadius: 8,
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  submitBtnDisabled: { backgroundColor: '#374151' },
  submitText: { color: '#FFF', fontSize: 16, fontWeight: '700' },
  submitTextDisabled: { color: '#9CA3AF' },
});
