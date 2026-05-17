import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { api, FileContent } from '../../lib/api-client';
import { CodeViewer } from '../../components/CodeViewer';

export default function CodeScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [file, setFile] = useState<FileContent | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadFile();
    }
  }, [id]);

  const loadFile = async () => {
    if (!id) return;

    setLoading(true);
    try {
      const { data } = await api.files.get(id);
      setFile(data);
    } catch (error) {
      console.error('Failed to load file:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#ffd700" />
      </View>
    );
  }

  if (!file) {
    return (
      <View style={styles.error}>
        <Text style={styles.errorText}>File not found</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.path}>{file.path}</Text>
        <Text style={styles.language}>{file.language}</Text>
      </View>
      <CodeViewer code={file.content} language={file.language} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  path: {
    fontSize: 14,
    color: '#ffd700',
    fontFamily: 'monospace',
    marginBottom: 4,
  },
  language: {
    fontSize: 12,
    color: '#666',
    textTransform: 'uppercase',
  },
  loading: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0a0a0a',
  },
  error: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0a0a0a',
  },
  errorText: {
    fontSize: 16,
    color: '#666',
  },
});
