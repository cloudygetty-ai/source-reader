import React from 'react';
import { View, ScrollView, Text, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

interface CodeViewerProps {
  code: string;
  language: string;
}

export function CodeViewer({ code, language }: CodeViewerProps) {
  // Generate syntax-highlighted HTML
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github-dark.min.css">
      <script src="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/highlight.min.js"></script>
      <style>
        body {
          margin: 0;
          padding: 16px;
          background: #0d1117;
          color: #c9d1d9;
          font-family: 'SF Mono', Monaco, 'Cascadia Code', monospace;
          font-size: 13px;
          line-height: 1.6;
        }
        pre {
          margin: 0;
          overflow-x: auto;
        }
        code {
          display: block;
        }
        .line-number {
          color: #6e7681;
          user-select: none;
          padding-right: 16px;
        }
      </style>
    </head>
    <body>
      <pre><code class="language-${language}">${escapeHtml(code)}</code></pre>
      <script>hljs.highlightAll();</script>
    </body>
    </html>
  `;

  return (
    <View style={styles.container}>
      <WebView
        source={{ html }}
        style={styles.webview}
        scrollEnabled={true}
        showsVerticalScrollIndicator={true}
      />
    </View>
  );
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d1117',
  },
  webview: {
    flex: 1,
    backgroundColor: '#0d1117',
  },
});
