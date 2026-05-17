import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
} from 'react-native';
import { FileMetadata } from '../lib/api-client';

interface FileTreeProps {
  files: FileMetadata[];
  onFilePress: (file: FileMetadata) => void;
}

interface TreeNode {
  name: string;
  path: string;
  isDirectory: boolean;
  children?: TreeNode[];
  file?: FileMetadata;
}

export function FileTree({ files, onFilePress }: FileTreeProps) {
  const [expanded, setExpanded] = useState<Set<string>>(new Set(['/']));

  const tree = buildTree(files);

  const toggleExpand = (path: string) => {
    const newExpanded = new Set(expanded);
    if (newExpanded.has(path)) {
      newExpanded.delete(path);
    } else {
      newExpanded.add(path);
    }
    setExpanded(newExpanded);
  };

  const renderNode = (node: TreeNode, depth: number = 0) => {
    const isExpanded = expanded.has(node.path);
    const icon = node.isDirectory ? (isExpanded ? '📂' : '📁') : '📄';

    return (
      <View key={node.path}>
        <TouchableOpacity
          style={[styles.item, { paddingLeft: 16 + depth * 20 }]}
          onPress={() => {
            if (node.isDirectory) {
              toggleExpand(node.path);
            } else if (node.file) {
              onFilePress(node.file);
            }
          }}
        >
          <Text style={styles.icon}>{icon}</Text>
          <Text style={styles.name}>{node.name}</Text>
        </TouchableOpacity>
        {node.isDirectory && isExpanded && node.children && (
          <View>
            {node.children.map((child) => renderNode(child, depth + 1))}
          </View>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {tree.children?.map((node) => renderNode(node))}
    </View>
  );
}

function buildTree(files: FileMetadata[]): TreeNode {
  const root: TreeNode = {
    name: '/',
    path: '/',
    isDirectory: true,
    children: [],
  };

  files.forEach((file) => {
    const parts = file.path.split('/').filter(Boolean);
    let current = root;

    parts.forEach((part, index) => {
      const isLast = index === parts.length - 1;
      const path = '/' + parts.slice(0, index + 1).join('/');

      let child = current.children?.find((c) => c.path === path);

      if (!child) {
        child = {
          name: part,
          path,
          isDirectory: !isLast,
          children: isLast ? undefined : [],
          file: isLast ? file : undefined,
        };
        current.children!.push(child);
      }

      if (!isLast) {
        current = child;
      }
    });
  });

  return root;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1a1a1a',
  },
  icon: {
    fontSize: 16,
    marginRight: 8,
  },
  name: {
    fontSize: 14,
    color: '#e0e0e0',
    fontFamily: 'monospace',
  },
});
