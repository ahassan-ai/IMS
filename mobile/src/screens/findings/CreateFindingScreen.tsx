import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, ScrollView,
  TouchableOpacity, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { findingService } from '@/api/finding.service';

export const CreateFindingScreen: React.FC<any> = ({ route, navigation }) => {
  const { auditId } = route.params;
  const [description, setDescription] = useState('');
  const [evidence, setEvidence] = useState('');
  const [severity, setSeverity] = useState('minor');
  const [dueDate, setDueDate] = useState('');
  const [signatureRequired, setSignatureRequired] = useState(false);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!description.trim()) {
      Alert.alert('Validation', 'Description is required');
      return;
    }
    setSaving(true);
    try {
      await findingService.create({
        auditId,
        description: description.trim(),
        evidence: evidence.trim() || undefined,
        severity,
        dueDate: dueDate || new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
        departmentId: '',
        electronicSignatureRequired: signatureRequired,
      });
      Alert.alert('Success', 'Finding created');
      navigation.goBack();
    } catch {
      Alert.alert('Error', 'Failed to create finding');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView style={styles.container} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={styles.scroll}>
        <Text style={styles.label}>Description *</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          placeholder="Describe the finding..."
          placeholderTextColor="#9CA3AF"
          value={description}
          onChangeText={setDescription}
          multiline
        />

        <Text style={styles.label}>Evidence</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          placeholder="Evidence or notes..."
          placeholderTextColor="#9CA3AF"
          value={evidence}
          onChangeText={setEvidence}
          multiline
        />

        <Text style={styles.label}>Severity</Text>
        <View style={styles.severityRow}>
          {['minor', 'major', 'critical'].map((s) => (
            <TouchableOpacity
              key={s}
              style={[styles.severityBtn, severity === s && styles.severityBtnActive]}
              onPress={() => setSeverity(s)}
            >
              <Text style={[styles.severityText, severity === s && styles.severityTextActive]}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Due Date (YYYY-MM-DD)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. 2026-07-26"
          placeholderTextColor="#9CA3AF"
          value={dueDate}
          onChangeText={setDueDate}
        />

        <TouchableOpacity
          style={styles.checkboxRow}
          onPress={() => setSignatureRequired(!signatureRequired)}
        >
          <View style={[styles.checkbox, signatureRequired && styles.checkboxActive]}>
            {signatureRequired && <Text style={styles.checkmark}>✓</Text>}
          </View>
          <Text style={styles.checkboxLabel}>Require electronic signature</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.saveBtnText}>{saving ? 'Saving...' : 'Save Finding'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  scroll: { padding: 16 },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginTop: 16, marginBottom: 6 },
  input: {
    backgroundColor: '#FFF', borderRadius: 10, padding: 14, fontSize: 16,
    borderWidth: 1, borderColor: '#E5E7EB', color: '#111827',
  },
  multiline: { minHeight: 100, textAlignVertical: 'top' },
  severityRow: { flexDirection: 'row', gap: 8 },
  severityBtn: {
    flex: 1, padding: 12, borderRadius: 8, borderWidth: 1, borderColor: '#D1D5DB',
    alignItems: 'center', backgroundColor: '#FFF',
  },
  severityBtnActive: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  severityText: { color: '#374151', fontWeight: '600' },
  severityTextActive: { color: '#FFF' },
  checkboxRow: { flexDirection: 'row', alignItems: 'center', marginTop: 20 },
  checkbox: {
    width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: '#D1D5DB',
    justifyContent: 'center', alignItems: 'center', marginRight: 10,
  },
  checkboxActive: { backgroundColor: '#2563EB', borderColor: '#2563EB' },
  checkmark: { color: '#FFF', fontSize: 14, fontWeight: '700' },
  checkboxLabel: { fontSize: 15, color: '#374151' },
  saveBtn: { backgroundColor: '#2563EB', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 24 },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#FFF', fontSize: 18, fontWeight: '700' },
});
