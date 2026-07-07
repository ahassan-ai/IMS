import React, { useState } from 'react';
import {
  View, Text, TextInput, StyleSheet, ScrollView,
  TouchableOpacity, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { auditService } from '@/api/audit.service';

interface Props {
  route: any;
  navigation: any;
}

export const MeetingScreen: React.FC<Props> = ({ route, navigation }) => {
  const { auditId, meetingType } = route.params;
  const isOpening = meetingType === 'opening';

  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState(new Date().toTimeString().slice(0, 5));
  const [location, setLocation] = useState('');
  const [attendees, setAttendees] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    try {
      await auditService.sync(auditId, {
        [meetingType]: {
          date,
          time,
          location,
          attendees: attendees.split('\n').filter(Boolean),
          notes,
          conductedAt: new Date().toISOString(),
        },
      });
      Alert.alert('Success', `${isOpening ? 'Opening' : 'Closing'} meeting saved`);
      navigation.goBack();
    } catch {
      Alert.alert('Error', 'Failed to save meeting');
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView style={styles.scroll}>
        <View style={styles.banner}>
          <Text style={styles.bannerIcon}>{isOpening ? '▶' : '■'}</Text>
          <Text style={styles.bannerText}>
            {isOpening ? 'Opening Meeting' : 'Closing Meeting'}
          </Text>
        </View>

        <Text style={styles.label}>Date</Text>
        <TextInput
          style={styles.input}
          value={date}
          onChangeText={setDate}
          placeholder="YYYY-MM-DD"
          placeholderTextColor="#9CA3AF"
        />

        <Text style={styles.label}>Time</Text>
        <TextInput
          style={styles.input}
          value={time}
          onChangeText={setTime}
          placeholder="HH:MM"
          placeholderTextColor="#9CA3AF"
        />

        <Text style={styles.label}>Location</Text>
        <TextInput
          style={styles.input}
          value={location}
          onChangeText={setLocation}
          placeholder="Room / URL"
          placeholderTextColor="#9CA3AF"
        />

        <Text style={styles.label}>Attendees (one per line)</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={attendees}
          onChangeText={setAttendees}
          placeholder="Name - Role"
          placeholderTextColor="#9CA3AF"
          multiline
        />

        <Text style={styles.label}>Notes / Agenda</Text>
        <TextInput
          style={[styles.input, styles.multiline]}
          value={notes}
          onChangeText={setNotes}
          placeholder="Meeting notes..."
          placeholderTextColor="#9CA3AF"
          multiline
        />

        <TouchableOpacity
          style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          <Text style={styles.saveBtnText}>
            {saving ? 'Saving...' : `Save ${isOpening ? 'Opening' : 'Closing'} Meeting`}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  scroll: { padding: 16 },
  banner: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#2563EB',
    borderRadius: 12, padding: 16, marginBottom: 16,
  },
  bannerIcon: { fontSize: 20, color: '#FFF', marginRight: 12 },
  bannerText: { fontSize: 18, fontWeight: '700', color: '#FFF' },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginTop: 16, marginBottom: 6 },
  input: {
    backgroundColor: '#FFF', borderRadius: 10, padding: 14, fontSize: 16,
    borderWidth: 1, borderColor: '#E5E7EB', color: '#111827',
  },
  multiline: { minHeight: 100, textAlignVertical: 'top' },
  saveBtn: { backgroundColor: '#2563EB', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 24 },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#FFF', fontSize: 18, fontWeight: '700' },
});
