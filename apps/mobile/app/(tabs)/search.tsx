import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useStore } from '../../lib/store';
import { api, SearchResult } from '../../lib/api-client';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const { currentRepoId } = useStore();
  const router = useRouter();

  const handleSearch = async () => {
    if (!currentRepoId || !query.trim()) return;

    setLoading(true);
    try {
      const { data } = await api.search.semantic(query, currentRepoId);
      setResults(data);
    } catch (error) {
      console.error('Search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderResult = ({ item }: { item: SearchResult }) => (
    <TouchableOpacity
      style={styles.result}
      onPress={() => router.push(`/code/${item.id}`)}
    >
      <View style={styles.resultHeader}>
        <Text style={styles.resultPath}>{item.path}</Text>
        <Text style={styles.resultSimilarity}>
          {(item.similarity * 100).toFixed(0)}%
        </Text>
      </View>
      <Text style={styles.resultSnippet} numberOfLines={3}>
        {item.content.slice(0, 200)}...
      </Text>
    </TouchableOpacity>
  );

  if (!currentRepoId) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No repository selected</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.searchBar}>
        <TextInput
          style={styles.input}
          placeholder="Search code semantically..."
          placeholderTextColor="#666"
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={handleSearch}
        />
        <TouchableOpacity style={styles.searchButton} onPress={handleSearch}>
          <Text style={styles.searchButtonText}>Search</Text>
        </TouchableOpacity>
      </View>

      {loading && (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color="#ffd700" />
        </View>
      )}

      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        renderItem={renderResult}
        contentContainerStyle={styles.results}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  searchBar: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 8,
    padding: 12,
    color: '#e0e0e0',
    fontSize: 14,
    fontFamily: 'monospace',
  },
  searchButton: {
    backgroundColor: '#ffd700',
    borderRadius: 8,
    paddingHorizontal: 20,
    justifyContent: 'center',
  },
  searchButtonText: {
    color: '#0a0a0a',
    fontSize: 14,
    fontWeight: '600',
  },
  loading: {
    padding: 40,
    alignItems: 'center',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
  },
  results: {
    padding: 16,
  },
  result: {
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    padding: 16,
    marginBottom: 12,
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  resultPath: {
    fontSize: 13,
    color: '#ffd700',
    fontFamily: 'monospace',
    flex: 1,
  },
  resultSimilarity: {
    fontSize: 12,
    color: '#999',
    fontFamily: 'monospace',
  },
  resultSnippet: {
    fontSize: 12,
    color: '#999',
    lineHeight: 18,
    fontFamily: 'monospace',
  },
});
