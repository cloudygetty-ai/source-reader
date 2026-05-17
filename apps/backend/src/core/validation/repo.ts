import { z } from 'zod';

export const MAX_REPO_SIZE_MB = 500;
export const MAX_FILE_SIZE_MB = 10;
export const MAX_FILES_PER_REPO = 10000;

export const IGNORED_PATTERNS = [
  'node_modules/**',
  '.git/**',
  'dist/**',
  'build/**',
  'coverage/**',
  '.next/**',
  '.cache/**',
  '*.lock',
  'package-lock.json',
  'yarn.lock',
  'pnpm-lock.yaml',
  '*.min.js',
  '*.min.css',
  '*.map',
  '*.wasm',
];

export const ALLOWED_EXTENSIONS = [
  '.ts', '.tsx', '.js', '.jsx',
  '.py', '.go', '.rs',
  '.java', '.c', '.cpp', '.h', '.hpp',
  '.rb', '.php', '.swift', '.kt',
  '.md', '.json', '.yaml', '.yml',
  '.sql', '.graphql',
];

export const CloneRepoSchema = z.object({
  url: z.string().url().refine(
    (url) => {
      const parsed = new URL(url);
      return ['github.com', 'gitlab.com', 'bitbucket.org'].some(
        (domain) => parsed.hostname.includes(domain)
      );
    },
    { message: 'Only GitHub, GitLab, and Bitbucket URLs are allowed' }
  ),
  userId: z.string().min(1),
});

export function shouldIgnoreFile(path: string): boolean {
  const ext = path.substring(path.lastIndexOf('.'));
  
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return true;
  }

  return IGNORED_PATTERNS.some(pattern => {
    const regex = new RegExp(pattern.replace('**', '.*').replace('*', '[^/]*'));
    return regex.test(path);
  });
}

export function validateFileSize(sizeBytes: number): boolean {
  return sizeBytes <= MAX_FILE_SIZE_MB * 1024 * 1024;
}

export function validateRepoSize(sizeBytes: number): boolean {
  return sizeBytes <= MAX_REPO_SIZE_MB * 1024 * 1024;
}
