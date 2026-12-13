import { useState } from 'react';
import { Check, Copy, Terminal } from 'lucide-react';

const JAVA_KEYWORDS = new Set([
  'public', 'private', 'protected', 'class', 'interface', 'abstract', 'extends', 'implements',
  'static', 'final', 'void', 'return', 'new', 'if', 'else', 'for', 'while', 'try', 'catch',
  'finally', 'throw', 'throws', 'synchronized', 'volatile', 'import', 'package', 'record',
  'int', 'long', 'double', 'boolean', 'char', 'true', 'false', 'null', 'this', 'super', 'instanceof',
]);

const SQL_KEYWORDS = new Set([
  'SELECT', 'FROM', 'WHERE', 'JOIN', 'LEFT', 'RIGHT', 'INNER', 'OUTER', 'FULL', 'ON', 'AS',
  'GROUP', 'BY', 'HAVING', 'ORDER', 'ASC', 'DESC', 'LIMIT', 'WITH', 'OVER', 'PARTITION',
  'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'INDEX', 'BEGIN', 'COMMIT',
  'ROLLBACK', 'AND', 'OR', 'IS', 'NULL', 'NOT', 'TRUE', 'FALSE', 'FOR', 'EXPLAIN', 'ANALYZE',
  'COUNT', 'AVG', 'SUM', 'MAX', 'MIN', 'DENSE_RANK', 'RANK', 'ROW_NUMBER',
]);

const PYTHON_KEYWORDS = new Set([
  'def', 'class', 'return', 'if', 'elif', 'else', 'for', 'while', 'in', 'not', 'and', 'or', 'is',
  'import', 'from', 'as', 'with', 'try', 'except', 'finally', 'raise', 'yield', 'async', 'await',
  'None', 'True', 'False', 'lambda', 'pass', 'break', 'continue', 'global', 'nonlocal', 'self',
]);

const JS_KEYWORDS = new Set([
  'const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'switch', 'case',
  'try', 'catch', 'finally', 'throw', 'async', 'await', 'import', 'from', 'export', 'default',
  'new', 'this', 'class', 'extends', 'typeof', 'instanceof', 'true', 'false', 'null', 'undefined',
  'interface', 'type', 'enum', 'implements', 'readonly',
]);

function highlightLine(line, lang) {
  if (lang === 'text') {
    return <span>{line || ' '}</span>;
  }

  const commentMarker = lang === 'sql' ? '--' : lang === 'python' ? '#' : '//';
  const commentIdx = line.indexOf(commentMarker);
  const codePart = commentIdx >= 0 ? line.slice(0, commentIdx) : line;
  const commentPart = commentIdx >= 0 ? line.slice(commentIdx) : '';

  const tokens = codePart.split(/(\s+|[(){}[\].,;:<>+\-*/=!&|]+|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|@\w+)/g);

  return (
    <>
      {tokens.map((tok, idx) => {
        if (!tok) return null;
        if ((tok.startsWith('"') && tok.endsWith('"')) || (tok.startsWith("'") && tok.endsWith("'"))) {
          return <span key={idx} className="text-[#34D399]">{tok}</span>;
        }
        if (tok.startsWith('@')) {
          return <span key={idx} className="text-amber-300">{tok}</span>;
        }
        if (/^\d+(\.\d+)?$/.test(tok)) {
          return <span key={idx} className="text-orange-300">{tok}</span>;
        }
        if (lang === 'java' && JAVA_KEYWORDS.has(tok)) {
          return <span key={idx} className="text-emerald-300 font-medium">{tok}</span>;
        }
        if (lang === 'python' && PYTHON_KEYWORDS.has(tok)) {
          return <span key={idx} className="text-emerald-300 font-medium">{tok}</span>;
        }
        if ((lang === 'javascript' || lang === 'typescript') && JS_KEYWORDS.has(tok)) {
          return <span key={idx} className="text-emerald-300 font-medium">{tok}</span>;
        }
        if (lang === 'sql' && SQL_KEYWORDS.has(tok.toUpperCase())) {
          return <span key={idx} className="text-emerald-300 font-medium">{tok}</span>;
        }
        if (lang === 'http' && /^(GET|POST|PUT|PATCH|DELETE|HTTP|\d{3})$/.test(tok)) {
          return <span key={idx} className="text-amber-300 font-semibold">{tok}</span>;
        }
        return <span key={idx}>{tok}</span>;
      })}
      {commentPart && <span className="text-[#96A59B]/70 italic">{commentPart}</span>}
    </>
  );
}

export function CodeBlock({ code, language = 'java' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const lines = String(code || '').split('\n');

  return (
    <div className="rounded-lg overflow-hidden border border-[#222C26] bg-[#141A16] dark:bg-[#0B0F0D] text-[#E6ECE8] max-w-full">
      <div className="flex items-center justify-between px-3.5 py-2 bg-[#1B241F] dark:bg-[#131916] border-b border-[#222C26] text-xs text-[#96A59B]">
        <span className="flex items-center gap-1.5 font-mono uppercase tracking-wider text-[11px]">
          <Terminal className="w-3.5 h-3.5 text-[#34D399]" />
          {language}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded hover:bg-[#222C26] text-[#E6ECE8] transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#34D399]" />
              <span className="text-[#34D399]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Code</span>
            </>
          )}
        </button>
      </div>
      <pre className="p-4 overflow-x-auto text-[13px] leading-relaxed font-mono">
        <code>
          {lines.map((line, i) => (
            <div key={i} className="table-row">
              <span className="table-cell pr-4 text-right select-none text-[#526056] text-[11px] w-6">
                {i + 1}
              </span>
              <span className="table-cell">{highlightLine(line, language)}</span>
            </div>
          ))}
        </code>
      </pre>
    </div>
  );
}
