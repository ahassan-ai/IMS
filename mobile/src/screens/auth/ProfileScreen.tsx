import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { useAuthStore } from '@/store/authStore';
import { authService } from '@/api/auth.service';

export const ProfileScreen: React.FC = () => {
  const { user, logout: storeLogout } = useAuthStore();

  const handleLogout = async () => {
    await authService.logout();
    storeLogout();
  };

  if (!user) return null;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {user.firstName?.[0]}{user.lastName?.[0]}
          </Text>
        </View>
        <Text style={styles.name}>
          {user.firstName} {user.lastName}
        </Text>
        <Text style={styles.email}>{user.email}</Text>
        <Text style={styles.jobTitle}>{user.jobTitle}</Text>
      </View>

      <View style={styles.section}>
        <Text style={styles.label}>Department</Text>
        <Text style={styles.value}>{user.department?.name || 'N/A'}</Text>
        <Text style={styles.label}>Role</Text>
        <Text style={styles.value}>
          {user.roles?.map((r) => r.name).join(', ') || 'N/A'}
        </Text>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: { alignItems: 'center', paddingTop: 48, paddingBottom: 24, backgroundColor: '#FFF' },
  avatar: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: '#2563EB',
    justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  avatarText: { color: '#FFF', fontSize: 32, fontWeight: '700' },
  name: { fontSize: 22, fontWeight: '700', color: '#111827' },
  email: { fontSize: 14, color: '#6B7280', marginTop: 4 },
  jobTitle: { fontSize: 14, color: '#3B82F6', marginTop: 4 },
  section: { backgroundColor: '#FFF', padding: 16, marginTop: 8 },
  label: { fontSize: 12, fontWeight: '600', color: '#9CA3AF', textTransform: 'uppercase', marginTop: 12 },
  value: { fontSize: 16, color: '#111827', marginTop: 4 },
  logoutBtn: {
    marginHorizontal: 16, marginTop: 24, marginBottom: 48,
    backgroundColor: '#FFF', borderRadius: 12, padding: 16,
    alignItems: 'center', borderWidth: 1, borderColor: '#EF4444',
  },
  logoutText: { color: '#EF4444', fontSize: 16, fontWeight: '600' },
});
