import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useStore } from '../../lib/store';
import { api, FileMetadata } from '../../lib/api-client';
import { FileTree } from '../../components/FileTree';

export default function ExploreScreen() {
  const [files, setFiles] = useState<FileMetadata[]>([]);
  const [loading, setLoading] = useState(false);
  const { currentRepoId } = useStore();
  const router = useRouter();

  useEffect(() => {
    if (currentRepoId) {
      loadFiles();
    }
  }, [currentRepoId]);

  const loadFiles = async () => {
    if (!currentRepoId) return;

    setLoading(true);
    try {
      const { data } = await api.files.list(currentRepoId);
      setFiles(data);
    } catch (error) {
      console.error('Failed to load files:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilePress = (file: FileMetadata) => {
    router.push(`/code/${file.id}`);
  };

  if (!currentRepoId) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No repository selected</Text>
        <Text style={styles.emptySubtext}>Clone a repository first</Text>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#ffd700" />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <FileTree files={files} onFilePress={handleFilePress} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0a0a0a',
  },
  empty: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0a0a0a',
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#444',
    marginTop: 8,
  },
});
