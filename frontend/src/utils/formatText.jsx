function renderInlineCodeAndItalic(text, keyPrefix = '') {
  const parts = String(text || '').split(/(`[^`]+`|\*[^*\s][^*]*?\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={`${keyPrefix}c${i}`}
          className="px-1.5 py-0.5 rounded bg-[#E4E9E5]/70 dark:bg-[#222C26] text-[#15803D] dark:text-[#34D399] font-mono text-[0.88em]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={`${keyPrefix}e${i}`} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    return part;
  });
}

export function renderFormattedText(text) {
  if (text === null || text === undefined) return null;
  const raw = String(text);
  const parts = raw.split(/(\*\*(?:(?!\*\*).)+\*\*)/g);

  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      const inner = part.slice(2, -2);
      return (
        <strong
          key={`b${i}`}
          className="font-semibold text-[#141A16] dark:text-[#E6ECE8]"
        >
          {renderInlineCodeAndItalic(inner, `b${i}-`)}
        </strong>
      );
    }
    return (
      <span key={`t${i}`}>{renderInlineCodeAndItalic(part, `t${i}-`)}</span>
    );
  });
}

export function inferCodeLanguage(skillId = '', codeText = '') {
  const id = String(skillId || '').toLowerCase();
  const code = String(codeText || '');

  if (id.includes('sql')) return 'sql';
  if (id.includes('python') || id.includes('ml') || id.includes('llm') || id.includes('deep')) {
    return 'python';
  }
  if (id.includes('react-ts') || id.includes('typescript')) return 'typescript';
  if (
    id.includes('react') ||
    id.includes('js') ||
    id.includes('node') ||
    id.includes('html') ||
    id.includes('machine-coding') ||
    id.includes('frontend') ||
    id.includes('mongo')
  ) {
    return 'javascript';
  }

  if (/^\s*(SELECT|WITH|CREATE\s+TABLE|EXPLAIN\s+ANALYZE|BEGIN\b)/im.test(code)) {
    return 'sql';
  }
  if (/^\s*(def\s+\w+|from\s+\w+\s+import|import\s+\w+\s+as\s+)/m.test(code)) {
    return 'python';
  }
  if (/^\s*(const\s+|let\s+|function\s+|export\s+(default\s+)?function|app\.(get|post|use)\()/m.test(code)) {
    return 'javascript';
  }
  if (/^\s*(GET|POST|PUT|PATCH|DELETE)\s+\//m.test(code)) {
    return 'http';
  }
  return 'java';
}
