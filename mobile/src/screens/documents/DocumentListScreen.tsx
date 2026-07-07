import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, TextInput } from 'react-native';
import { documentService } from '@/api/document.service';
import type { Document } from '@/types';
import { DocumentCard } from '@/components/DocumentCard';
import { LoadingIndicator } from '@/components/LoadingIndicator';

export const DocumentListScreen: React.FC<any> = ({ navigation }) => {
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    (async () => {
      try { const r = await documentService.getAll({ limit: '100' }); setDocuments(r.data); }
      catch { setDocuments([]); }
      finally { setLoading(false); }
    })();
  }, []);

  const handleSearch = async () => {
    if (!search.trim()) return;
    try {
      setLoading(true);
      const r = await documentService.search(search.trim());
      setDocuments(r.data);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };

  if (loading) return <LoadingIndicator />;

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search documents..."
          placeholderTextColor="#9CA3AF"
          value={search}
          onChangeText={setSearch}
          onSubmitEditing={handleSearch}
        />
        <TouchableOpacity style={styles.searchBtn} onPress={handleSearch}>
          <Text style={styles.searchBtnText}>Search</Text>
        </TouchableOpacity>
      </View>
      <FlatList
        data={documents}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <DocumentCard document={item} onPress={(d) => navigation.navigate('DocumentDetail', { documentId: d.id })} />
        )}
      />
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('Scan')}
      >
        <Text style={styles.fabText}>Scan</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  searchBar: { flexDirection: 'row', padding: 12, gap: 8, backgroundColor: '#FFF' },
  searchInput: { flex: 1, backgroundColor: '#F3F4F6', borderRadius: 10, padding: 10, fontSize: 14, color: '#111827' },
  searchBtn: { backgroundColor: '#2563EB', borderRadius: 10, paddingHorizontal: 16, justifyContent: 'center' },
  searchBtnText: { color: '#FFF', fontWeight: '600' },
  fab: {
    position: 'absolute', bottom: 24, right: 24,
    backgroundColor: '#2563EB', width: 64, height: 64, borderRadius: 32,
    justifyContent: 'center', alignItems: 'center',
    shadowColor: '#2563EB', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3, shadowRadius: 8, elevation: 6,
  },
  fabText: { color: '#FFF', fontSize: 14, fontWeight: '700' },
});
