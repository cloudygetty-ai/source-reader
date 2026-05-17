const SECRET_PATTERNS = [
  // API Keys
  /(?:api[_-]?key|apikey)[\s:=]["']?([a-zA-Z0-9_\-]{32,})/gi,
  
  // AWS
  /AKIA[0-9A-Z]{16}/g,
  /(?:aws[_-]?secret[_-]?access[_-]?key)[\s:=]["']?([a-zA-Z0-9/+=]{40})/gi,
  
  // GitHub
  /ghp_[a-zA-Z0-9]{36}/g,
  /gho_[a-zA-Z0-9]{36}/g,
  /ghu_[a-zA-Z0-9]{36}/g,
  /ghs_[a-zA-Z0-9]{36}/g,
  
  // OpenAI
  /sk-[a-zA-Z0-9]{48}/g,
  
  // Stripe
  /sk_live_[a-zA-Z0-9]{24,}/g,
  /rk_live_[a-zA-Z0-9]{24,}/g,
  
  // Generic tokens
  /(?:token|bearer)[\s:=]["']?([a-zA-Z0-9_\-\.]{32,})/gi,
  
  // Private keys
  /-----BEGIN (?:RSA |EC |DSA )?PRIVATE KEY-----/g,
  
  // Database URLs
  /(?:mongodb|postgres|mysql):\/\/[^\s'"]+/gi,
];

export interface SecretMatch {
  pattern: string;
  match: string;
  line: number;
  column: number;
}

export function scanForSecrets(content: string, filePath: string): SecretMatch[] {
  const matches: SecretMatch[] = [];
  const lines = content.split('\n');

  lines.forEach((line, lineIndex) => {
    SECRET_PATTERNS.forEach((pattern) => {
      const regex = new RegExp(pattern);
      let match;

      while ((match = regex.exec(line)) !== null) {
        matches.push({
          pattern: pattern.source,
          match: match[0],
          line: lineIndex + 1,
          column: match.index,
        });
      }
    });
  });

  return matches;
}

export function redactSecrets(content: string): string {
  let redacted = content;

  SECRET_PATTERNS.forEach((pattern) => {
    redacted = redacted.replace(pattern, (match) => {
      return '[REDACTED]';
    });
  });

  return redacted;
}

export function shouldRejectFile(secrets: SecretMatch[]): boolean {
  return secrets.length > 0;
}
