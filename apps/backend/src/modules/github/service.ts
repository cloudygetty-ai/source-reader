import simpleGit from 'simple-git';
import * as fs from 'fs/promises';
import * as path from 'path';

const CLONE_DIR = '/tmp/source-reader-repos';

export async function cloneRepository(url: string, userId: string): Promise<string> {
  const repoName = url.split('/').pop()?.replace('.git', '') || 'repo';
  const targetDir = path.join(CLONE_DIR, userId, repoName, Date.now().toString());

  await fs.mkdir(targetDir, { recursive: true });

  const git = simpleGit();
  await git.clone(url, targetDir, { '--depth': 1 });

  return targetDir;
}

export async function scanDirectory(dir: string): Promise<string[]> {
  const files: string[] = [];
  const entries = await fs.readdir(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);

    if (shouldIgnore(entry.name)) continue;

    if (entry.isDirectory()) {
      files.push(...await scanDirectory(fullPath));
    } else if (isCodeFile(entry.name)) {
      files.push(fullPath);
    }
  }

  return files;
}

function shouldIgnore(name: string): boolean {
  const ignorePatterns = [
    'node_modules',
    '.git',
    'dist',
    'build',
    'coverage',
    '.next',
    '.expo',
    'vendor',
    '__pycache__',
    '.venv',
    'venv',
    'target',
    'out',
  ];
  return ignorePatterns.includes(name) || name.startsWith('.');
}

function isCodeFile(name: string): boolean {
  const codeExtensions = [
    '.ts', '.tsx', '.js', '.jsx',
    '.py', '.java', '.kt', '.swift',
    '.cpp', '.cc', '.h', '.hpp',
    '.cs', '.go', '.rs', '.rb',
  ];
  return codeExtensions.some(ext => name.endsWith(ext));
}

export async function cleanup(dir: string): Promise<void> {
  await fs.rm(dir, { recursive: true, force: true });
}
