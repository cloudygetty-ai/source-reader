import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useStore } from '../../lib/store';
import { api } from '../../lib/api-client';

export default function CloneScreen() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const { userId, setCurrentRepo } = useStore();

  const handleClone = async () => {
    if (!url.trim()) {
      Alert.alert('Error', 'Please enter a repository URL');
      return;
    }

    setLoading(true);
    try {
      const { data } = await api.repository.clone(url, userId);
      setCurrentRepo(data.repositoryId);
      Alert.alert(
        'Success',
        `Cloned repository with ${data.filesProcessed} files`,
        [{ text: 'OK' }]
      );
      setUrl('');
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to clone repository');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Source Code Reader</Text>
      <Text style={styles.subtitle}>
        Clone a repository to analyze its structure
      </Text>

      <TextInput
        style={styles.input}
        placeholder="https://github.com/username/repo"
        placeholderTextColor="#666"
        value={url}
        onChangeText={setUrl}
        autoCapitalize="none"
        autoCorrect={false}
      />

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleClone}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#0a0a0a" />
        ) : (
          <Text style={styles.buttonText}>Clone Repository</Text>
        )}
      </TouchableOpacity>

      <View style={styles.examples}>
        <Text style={styles.examplesTitle}>Try these:</Text>
        <TouchableOpacity onPress={() => setUrl('https://github.com/cloudygetty-ai/anl')}>
          <Text style={styles.exampleText}>cloudygetty-ai/anl</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    backgroundColor: '#0a0a0a',
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#ffd700',
    marginTop: 40,
    fontFamily: 'monospace',
  },
  subtitle: {
    fontSize: 16,
    color: '#999',
    marginTop: 8,
    marginBottom: 40,
  },
  input: {
    backgroundColor: '#1a1a1a',
    borderWidth: 1,
    borderColor: '#333',
    borderRadius: 8,
    padding: 16,
    color: '#e0e0e0',
    fontSize: 16,
    fontFamily: 'monospace',
  },
  button: {
    backgroundColor: '#ffd700',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#0a0a0a',
    fontSize: 16,
    fontWeight: '600',
  },
  examples: {
    marginTop: 40,
  },
  examplesTitle: {
    fontSize: 14,
    color: '#666',
    marginBottom: 12,
  },
  exampleText: {
    fontSize: 14,
    color: '#ffd700',
    fontFamily: 'monospace',
    marginBottom: 8,
  },
});
