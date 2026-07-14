import type { Lang, ParsedFile, Symbol } from "../types";
import { detectLang } from "./language";

interface Rule {
  regex: RegExp;
  kind: Symbol["kind"];
  nameGroup: number;
}

// One rule set per language family. Patterns are intentionally conservative —
// false negatives are fine, false positives pollute the graph.
const RULES: Partial<Record<Lang, Rule[]>> = {
  typescript: [
    { regex: /^\s*export\s+(?:default\s+)?(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/gm, kind: "function", nameGroup: 1 },
    { regex: /^\s*(?:export\s+)?(?:default\s+)?(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/gm, kind: "function", nameGroup: 1 },
    { regex: /^\s*export\s+(?:default\s+)?class\s+([A-Za-z_$][\w$]*)/gm, kind: "class", nameGroup: 1 },
    { regex: /^\s*(?:export\s+)?interface\s+([A-Za-z_$][\w$]*)/gm, kind: "interface", nameGroup: 1 },
    { regex: /^\s*(?:export\s+)?(?:const|let)\s+([A-Z][\w$]*)\s*(?::[^=]+)?=\s*(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*(?::[^=]+)?=>/gm, kind: "component", nameGroup: 1 },
    { regex: /^\s*(?:export\s+)?const\s+([a-z_$][\w$]*)\s*(?::[^=]+)?=\s*(?:async\s*)?\([^)]*\)\s*(?::[^=]+)?=>/gm, kind: "function", nameGroup: 1 },
  ],
  python: [
    { regex: /^\s*def\s+([A-Za-z_]\w*)\s*\(/gm, kind: "function", nameGroup: 1 },
    { regex: /^\s*class\s+([A-Za-z_]\w*)/gm, kind: "class", nameGroup: 1 },
  ],
  go: [
    { regex: /^\s*func\s+(?:\([^)]*\)\s*)?([A-Za-z_]\w*)\s*\(/gm, kind: "function", nameGroup: 1 },
    { regex: /^\s*type\s+([A-Za-z_]\w*)\s+struct/gm, kind: "struct", nameGroup: 1 },
  ],
  rust: [
    { regex: /^\s*(?:pub\s+)?fn\s+([A-Za-z_]\w*)/gm, kind: "function", nameGroup: 1 },
    { regex: /^\s*(?:pub\s+)?struct\s+([A-Za-z_]\w*)/gm, kind: "struct", nameGroup: 1 },
    { regex: /^\s*(?:pub\s+)?enum\s+([A-Za-z_]\w*)/gm, kind: "class", nameGroup: 1 },
  ],
  java: [
    { regex: /^\s*(?:public|private|protected)?\s*(?:static\s+)?(?:final\s+)?class\s+([A-Za-z_]\w*)/gm, kind: "class", nameGroup: 1 },
    { regex: /^\s*(?:public|private|protected)?\s*interface\s+([A-Za-z_]\w*)/gm, kind: "interface", nameGroup: 1 },
    { regex: /^\s*(?:public|private|protected)\s+(?:static\s+)?[\w<>\[\]]+\s+([a-z_]\w*)\s*\([^;]*\)\s*\{/gm, kind: "method", nameGroup: 1 },
  ],
  kotlin: [
    { regex: /^\s*(?:private\s+|public\s+|internal\s+)?fun\s+([A-Za-z_]\w*)/gm, kind: "function", nameGroup: 1 },
    { regex: /^\s*(?:data\s+)?class\s+([A-Za-z_]\w*)/gm, kind: "class", nameGroup: 1 },
    { regex: /^\s*interface\s+([A-Za-z_]\w*)/gm, kind: "interface", nameGroup: 1 },
  ],
  swift: [
    { regex: /^\s*(?:public\s+|private\s+|internal\s+|fileprivate\s+)?func\s+([A-Za-z_]\w*)/gm, kind: "function", nameGroup: 1 },
    { regex: /^\s*(?:public\s+|private\s+|internal\s+)?class\s+([A-Za-z_]\w*)/gm, kind: "class", nameGroup: 1 },
    { regex: /^\s*(?:public\s+|private\s+|internal\s+)?struct\s+([A-Za-z_]\w*)/gm, kind: "struct", nameGroup: 1 },
    { regex: /^\s*protocol\s+([A-Za-z_]\w*)/gm, kind: "interface", nameGroup: 1 },
  ],
  cpp: [
    { regex: /^\s*class\s+([A-Za-z_]\w*)/gm, kind: "class", nameGroup: 1 },
    { regex: /^\s*struct\s+([A-Za-z_]\w*)/gm, kind: "struct", nameGroup: 1 },
    { regex: /^\s*(?:[\w:<>&*]+\s+)+([A-Za-z_]\w*)\s*\([^;{]*\)\s*\{/gm, kind: "function", nameGroup: 1 },
  ],
  csharp: [
    { regex: /^\s*(?:public|private|protected|internal)?\s*(?:static\s+)?(?:sealed\s+)?class\s+([A-Za-z_]\w*)/gm, kind: "class", nameGroup: 1 },
    { regex: /^\s*(?:public|private|protected|internal)?\s*interface\s+([A-Za-z_]\w*)/gm, kind: "interface", nameGroup: 1 },
    { regex: /^\s*(?:public|private|protected|internal)\s+(?:static\s+)?[\w<>\[\]]+\s+([A-Za-z_]\w*)\s*\([^;]*\)\s*\{/gm, kind: "method", nameGroup: 1 },
  ],
};

const IMPORT_RULES: Partial<Record<Lang, RegExp[]>> = {
  typescript: [/import\s+(?:[\s\S]*?)\s+from\s+["']([^"']+)["']/gm, /require\(\s*["']([^"']+)["']\s*\)/gm],
  javascript: [/import\s+(?:[\s\S]*?)\s+from\s+["']([^"']+)["']/gm, /require\(\s*["']([^"']+)["']\s*\)/gm],
  python: [/^\s*from\s+([\w.]+)\s+import/gm, /^\s*import\s+([\w.]+)/gm],
  go: [/^\s*"([\w./-]+)"/gm],
  rust: [/^\s*use\s+([\w:]+)/gm],
  java: [/^\s*import\s+([\w.]+);/gm],
  kotlin: [/^\s*import\s+([\w.]+)/gm],
  swift: [/^\s*import\s+([A-Za-z_]\w*)/gm],
  cpp: [/^\s*#include\s+["<]([^">]+)[">]/gm],
  csharp: [/^\s*using\s+([\w.]+);/gm],
};

RULES.javascript = RULES.typescript;

function countLoc(content: string): number {
  return content.split("\n").filter((l) => l.trim().length > 0).length;
}

export function parseFile(path: string, content: string): ParsedFile {
  const lang = detectLang(path);
  const rules = RULES[lang] ?? [];
  const symbols: Symbol[] = [];
  const seen = new Set<string>();

  for (const rule of rules) {
    rule.regex.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = rule.regex.exec(content)) !== null) {
      const name = match[rule.nameGroup];
      if (!name) continue;
      const line = content.slice(0, match.index).split("\n").length;
      const key = `${rule.kind}:${name}:${line}`;
      if (seen.has(key)) continue;
      seen.add(key);
      symbols.push({ name, kind: rule.kind, line });
    }
  }
  symbols.sort((a, b) => a.line - b.line);

  const importRules = IMPORT_RULES[lang] ?? [];
  const imports = new Set<string>();
  for (const re of importRules) {
    re.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = re.exec(content)) !== null) {
      if (match[1]) imports.add(match[1]);
    }
  }

  return {
    path,
    lang,
    symbols,
    imports: Array.from(imports),
    loc: countLoc(content),
  };
}
