import Parser from 'tree-sitter';
import TypeScript from 'tree-sitter-typescript';
import Python from 'tree-sitter-python';
import Go from 'tree-sitter-go';
import Rust from 'tree-sitter-rust';

export interface ParsedSymbol {
  name: string;
  type: 'function' | 'class' | 'method' | 'variable' | 'import' | 'export';
  startLine: number;
  endLine: number;
  signature?: string;
}

export interface UniversalParseResult {
  language: string;
  symbols: ParsedSymbol[];
  imports: string[];
  exports: string[];
  complexity: number;
}

const parsers = new Map<string, Parser>();

function getParser(language: string): Parser | null {
  if (parsers.has(language)) {
    return parsers.get(language)!;
  }

  const parser = new Parser();
  
  switch (language) {
    case 'typescript':
    case 'tsx':
      parser.setLanguage(TypeScript.typescript);
      break;
    case 'javascript':
    case 'jsx':
      parser.setLanguage(TypeScript.javascript);
      break;
    case 'python':
      parser.setLanguage(Python);
      break;
    case 'go':
      parser.setLanguage(Go);
      break;
    case 'rust':
      parser.setLanguage(Rust);
      break;
    default:
      return null;
  }

  parsers.set(language, parser);
  return parser;
}

export function parseUniversal(
  code: string,
  language: string
): UniversalParseResult | null {
  const parser = getParser(language);
  if (!parser) return null;

  const tree = parser.parse(code);
  const symbols: ParsedSymbol[] = [];
  const imports: string[] = [];
  const exports: string[] = [];
  let complexity = 1;

  function traverse(node: Parser.SyntaxNode) {
    // Universal patterns
    if (node.type.includes('function')) {
      symbols.push({
        name: extractName(node) || 'anonymous',
        type: 'function',
        startLine: node.startPosition.row,
        endLine: node.endPosition.row,
      });
    }

    if (node.type.includes('class')) {
      symbols.push({
        name: extractName(node) || 'anonymous',
        type: 'class',
        startLine: node.startPosition.row,
        endLine: node.endPosition.row,
      });
    }

    if (node.type.includes('import')) {
      const importPath = extractImportPath(node);
      if (importPath) imports.push(importPath);
    }

    if (node.type.includes('export')) {
      const exportName = extractName(node);
      if (exportName) exports.push(exportName);
    }

    // Complexity
    if (['if_statement', 'while_statement', 'for_statement', 'switch_statement'].includes(node.type)) {
      complexity++;
    }

    for (const child of node.children) {
      traverse(child);
    }
  }

  traverse(tree.rootNode);

  return { language, symbols, imports, exports, complexity };
}

function extractName(node: Parser.SyntaxNode): string | null {
  for (const child of node.children) {
    if (child.type === 'identifier' || child.type === 'name') {
      return child.text;
    }
  }
  return null;
}

function extractImportPath(node: Parser.SyntaxNode): string | null {
  for (const child of node.children) {
    if (child.type === 'string') {
      return child.text.replace(/['"]/g, '');
    }
  }
  return null;
}

export function detectLanguageFromExtension(filePath: string): string {
  const ext = filePath.split('.').pop()?.toLowerCase();
  const langMap: Record<string, string> = {
    ts: 'typescript',
    tsx: 'tsx',
    js: 'javascript',
    jsx: 'jsx',
    py: 'python',
    go: 'go',
    rs: 'rust',
  };
  return langMap[ext || ''] || 'unknown';
}
