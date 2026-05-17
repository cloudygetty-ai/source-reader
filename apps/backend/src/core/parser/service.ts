import { parse } from '@babel/parser';
import traverse from '@babel/traverse';
import * as fs from 'fs/promises';

export interface ParsedFile {
  ast: any;
  imports: string[];
  exports: string[];
  functions: string[];
  classes: string[];
  complexity: number;
}

export async function parseFile(filePath: string, content?: string): Promise<ParsedFile> {
  const code = content || await fs.readFile(filePath, 'utf-8');
  
  const ast = parse(code, {
    sourceType: 'module',
    plugins: ['typescript', 'jsx', 'decorators-legacy'],
    errorRecovery: true,
  });

  const imports: string[] = [];
  const exports: string[] = [];
  const functions: string[] = [];
  const classes: string[] = [];
  let complexity = 1;

  traverse(ast, {
    ImportDeclaration(path) {
      imports.push(path.node.source.value);
    },
    ExportNamedDeclaration(path) {
      if (path.node.declaration) {
        if (path.node.declaration.type === 'FunctionDeclaration') {
          exports.push(path.node.declaration.id?.name || 'anonymous');
        } else if (path.node.declaration.type === 'ClassDeclaration') {
          exports.push(path.node.declaration.id?.name || 'anonymous');
        }
      }
    },
    ExportDefaultDeclaration(path) {
      exports.push('default');
    },
    FunctionDeclaration(path) {
      functions.push(path.node.id?.name || 'anonymous');
    },
    ClassDeclaration(path) {
      classes.push(path.node.id?.name || 'anonymous');
    },
    IfStatement() {
      complexity++;
    },
    WhileStatement() {
      complexity++;
    },
    ForStatement() {
      complexity++;
    },
    SwitchCase() {
      complexity++;
    },
  });

  return { ast, imports, exports, functions, classes, complexity };
}

export function detectLanguage(filePath: string): string {
  const ext = filePath.split('.').pop()?.toLowerCase();
  const langMap: Record<string, string> = {
    ts: 'typescript',
    tsx: 'typescript',
    js: 'javascript',
    jsx: 'javascript',
    py: 'python',
    java: 'java',
    kt: 'kotlin',
    swift: 'swift',
    cpp: 'cpp',
    cs: 'csharp',
  };
  return langMap[ext || ''] || 'unknown';
}
