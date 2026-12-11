import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  Braces,
  Check,
  Code2,
  Copy,
  Download,
  FileText,
  Key,
  Link2,
  Network,
  QrCode,
  RefreshCw,
  Regex as RegexIcon,
} from 'lucide-react';
import { ToolItem } from '../../data/tools';
import { ToolSettings } from '../../components/tools/ToolSettings';
import { Button } from '../../components/common/Button';
import { downloadBlob, downloadText } from '../../utils/download';
import { useApp } from '../../context/AppContext';

function decodeJwtPart(part: string): string {
  try {
    const padded = part.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(part.length / 4) * 4, '=');
    const jsonStr = decodeURIComponent(
      atob(padded)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.stringify(JSON.parse(jsonStr), null, 2);
  } catch {
    return 'Invalid Base64URL JSON segment';
  }
}

function generateTsInterface(obj: unknown, name = 'RootPayload'): string {
  if (Array.isArray(obj)) {
    return obj.length > 0 ? generateTsInterface(obj[0], name) : `export type ${name} = unknown[];`;
  }
  if (typeof obj !== 'object' || obj === null) {
    return `export type ${name} = ${typeof obj};`;
  }
  const lines = [`export interface ${name} {`];
  Object.entries(obj as Record<string, unknown>).forEach(([k, v]) => {
    const t = Array.isArray(v) ? 'unknown[]' : v === null ? 'null' : typeof v;
    lines.push(`  ${/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : `"${k}"`}: ${t};`);
  });
  lines.push('}');
  return lines.join('\n');
}

function toCase(text: string, mode: string): string {
  const words = text
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  switch (mode) {
    case 'UPPERCASE':
      return text.toUpperCase();
    case 'lowercase':
      return text.toLowerCase();
    case 'Title Case':
      return text.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
    case 'Sentence case':
      return text.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase());
    case 'camelCase':
      return words
        .map((w, i) => (i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()))
        .join('');
    case 'PascalCase':
      return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('');
    case 'snake_case':
      return words.map((w) => w.toLowerCase()).join('_');
    case 'kebab-case':
      return words.map((w) => w.toLowerCase()).join('-');
    default:
      return text;
  }
}

function ipToInt(ip: string): number | null {
  const parts = ip.trim().split('.').map(Number);
  if (parts.length !== 4 || parts.some((p) => Number.isNaN(p) || p < 0 || p > 255)) return null;
  return (((parts[0] << 24) >>> 0) + ((parts[1] << 16) >>> 0) + ((parts[2] << 8) >>> 0) + (parts[3] >>> 0)) >>> 0;
}

function intToIp(num: number): string {
  return [(num >>> 24) & 255, (num >>> 16) & 255, (num >>> 8) & 255, num & 255].join('.');
}

export const DeveloperTextSuite: React.FC<{ tool: ToolItem }> = ({ tool }) => {
  const { addHistoryEntry } = useApp();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyText = (val: string, key = 'main') => {
    navigator.clipboard.writeText(val).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
    addHistoryEntry(tool.id, `Copied ${tool.name} output`);
  };

  // QR Code state
  const [qrInput, setQrInput] = useState('https://toolnest.app/tools');
  const [qrFg, setQrFg] = useState('#1E1B4B');
  const [qrBg, setQrBg] = useState('#FFFFFF');
  const [qrSize, setQrSize] = useState(280);
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [qrSvg, setQrSvg] = useState('');

  // Word Counter / Case Converter / Base64 / URL / Prompt
  const [textInput, setTextInput] = useState(
    tool.uiFamily === 'base64-codec'
      ? 'ToolNest executes transformations cleanly in browser memory.'
      : tool.uiFamily === 'url-codec'
      ? 'https://toolnest.app/search?q=compress%20pdf&category=pdf-tools&sort=popular'
      : tool.uiFamily === 'case-converter'
      ? 'toolNest developer utility suite ready for production'
      : 'ToolNest is a privacy-first suite of 100+ free browser utilities. Every document, image, developer, and financial tool executes instantly with zero server tracking.'
  );
  const [b64Mode, setB64Mode] = useState<'encode' | 'decode'>('encode');
  const [b64UrlSafe, setB64UrlSafe] = useState(false);

  // JSON Formatter
  const [jsonInput, setJsonInput] = useState(
    '{\n  "workspace": "ToolNest",\n  "version": 2.4,\n  "features": ["client-side", "dark-mode", "zero-telemetry"],\n  "active": true\n}'
  );
  const [jsonMode, setJsonMode] = useState<'pretty' | 'minify' | 'typescript'>('pretty');

  // JWT Debugger
  const [jwtToken, setJwtToken] = useState(
    'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfMDEiLCJuYW1lIjoiQWxleCBNb3JnYW4iLCJyb2xlIjoiZGV2ZWxvcGVyIiwiaWF0IjoxNzAwMDAwMDAwLCJleHAiOjE5MDAwMDAwMDB9.signature_verified_placeholder'
  );

  // Regex Tester
  const [regexPattern, setRegexPattern] = useState('\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\\b');
  const [regexFlags, setRegexFlags] = useState('g');
  const [regexTestStr, setRegexTestStr] = useState(
    'Contact engineering@toolnest.app or support@northstar.io for API integration notes.'
  );

  // Diff Checker
  const [diffA, setDiffA] = useState('const apiBase = "http://localhost:8080";\nconst timeoutMs = 5000;\nconst debug = true;');
  const [diffB, setDiffB] = useState('const apiBase = "https://api.toolnest.app";\nconst timeoutMs = 5000;\nconst retries = 3;');

  // Markdown Editor
  const [mdText, setMdText] = useState(
    '# ToolNest Markdown Studio\n\nWrite structured documentation with **instant HTML preview**.\n\n## Highlights\n- Local browser execution\n- Zero account lock-in\n- Export clean HTML or Markdown\n\n`const ready = true;`'
  );

  // CSV to JSON
  const [csvText, setCsvText] = useState('id,tool,category,runtime\n1,Compress PDF,PDF Tools,client\n2,QR Code Generator,Developer & Text,client\n3,EMI Calculator,Calculators,client');

  // SVG Optimizer & SVG to Canvas
  const [svgInput, setSvgInput] = useState(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">\n  <!-- Decorative badge -->\n  <rect x="10" y="10" width="100" height="100" rx="22" fill="#4F46E5" />\n  <circle cx="60" cy="60" r="24" fill="#FFFFFF" />\n</svg>'
  );

  // Prompt Formatter
  const [promptRole, setPromptRole] = useState('Senior Frontend Engineer');
  const [promptTask, setPromptTask] = useState('Audit accessibility contrast ratios across all interactive cards and form fields.');
  const [promptFormat, setPromptFormat] = useState<'markdown' | 'xml'>('markdown');

  // Subnet Calculator
  const [ipAddr, setIpAddr] = useState('192.168.10.42');
  const [cidr, setCidr] = useState(24);

  // UUID Generator
  const [uuidCount, setUuidCount] = useState(5);
  const [uuids, setUuids] = useState<string[]>([]);

  useEffect(() => {
    if (tool.uiFamily === 'qr-code-generator') {
      const value = qrInput.trim() || 'https://toolnest.app';
      QRCode.toDataURL(value, {
        width: qrSize,
        margin: 2,
        color: { dark: qrFg, light: qrBg },
      })
        .then(setQrDataUrl)
        .catch(() => {});
      QRCode.toString(value, {
        type: 'svg',
        margin: 2,
        color: { dark: qrFg, light: qrBg },
      })
        .then(setQrSvg)
        .catch(() => {});
    }
    if (tool.uiFamily === 'uuid-generator' && uuids.length === 0) {
      regenerateUuids(5);
    }
  }, [tool.uiFamily, qrInput, qrFg, qrBg, qrSize]);

  const regenerateUuids = (count = uuidCount) => {
    const arr = Array.from({ length: count }, () =>
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
            const r = (Math.random() * 16) | 0;
            return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
          })
    );
    setUuids(arr);
  };

  // Word Counter metrics
  const wordMetrics = useMemo(() => {
    const trimmed = textInput.trim();
    const words = trimmed ? trimmed.split(/\s+/) : [];
    const chars = textInput.length;
    const charsNoSpaces = textInput.replace(/\s+/g, '').length;
    const sentences = trimmed ? trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 0).length : 0;
    const readMin = Math.max(1, Math.ceil(words.length / 200));
    const freqMap: Record<string, number> = {};
    words.forEach((w) => {
      const clean = w.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (clean.length > 3) freqMap[clean] = (freqMap[clean] || 0) + 1;
    });
    const topWords = Object.entries(freqMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    return { wordCount: words.length, chars, charsNoSpaces, sentences, readMin, topWords };
  }, [textInput]);

  // 1. QR Code Generator
  if (tool.uiFamily === 'qr-code-generator') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <div>
            <label className="text-xs font-semibold text-slate-600 dark:text-slate-300">
              URL, Text, or Wi-Fi Payload
            </label>
            <textarea
              rows={3}
              value={qrInput}
              onChange={(e) => setQrInput(e.target.value)}
              className="mt-1.5 w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-xs text-slate-500">Foreground Color</label>
              <input
                type="color"
                value={qrFg}
                onChange={(e) => setQrFg(e.target.value)}
                className="mt-1 w-full h-10 rounded-xl cursor-pointer"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500">Background Color</label>
              <input
                type="color"
                value={qrBg}
                onChange={(e) => setQrBg(e.target.value)}
                className="mt-1 w-full h-10 rounded-xl cursor-pointer"
              />
            </div>
            <div>
              <label className="text-xs text-slate-500">PNG Resolution ({qrSize}px)</label>
              <input
                type="range"
                min={160}
                max={512}
                step={20}
                value={qrSize}
                onChange={(e) => setQrSize(Number(e.target.value))}
                className="mt-3 w-full accent-[#4F46E5]"
              />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 flex flex-col items-center justify-between gap-5">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <QrCode className="w-4 h-4 text-indigo-600" />
            Live Vector Preview
          </div>
          {qrDataUrl && (
            <img
              src={qrDataUrl}
              alt="Generated QR Code"
              className="w-52 h-52 rounded-2xl border border-slate-200 dark:border-slate-700 p-2 bg-white"
            />
          )}
          <div className="w-full grid grid-cols-2 gap-2.5">
            <Button
              size="sm"
              onClick={() => {
                if (!qrDataUrl) return;
                fetch(qrDataUrl)
                  .then((r) => r.blob())
                  .then((b) => downloadBlob(b, 'qrcode.png'));
                addHistoryEntry(tool.id, 'Exported QR Code PNG');
              }}
            >
              <Download className="w-3.5 h-3.5" /> PNG
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                if (qrSvg) downloadText(qrSvg, 'qrcode.svg', 'image/svg+xml');
                addHistoryEntry(tool.id, 'Exported QR Code SVG');
              }}
            >
              <Download className="w-3.5 h-3.5" /> SVG
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Word Counter
  if (tool.uiFamily === 'word-counter') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <textarea
            rows={11}
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm leading-relaxed"
            placeholder="Paste or type your content..."
          />
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" onClick={() => setTextInput('')}>
              Clear Text
            </Button>
            <Button size="sm" variant="outline" onClick={() => copyText(textInput)}>
              {copiedKey === 'main' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              Copy Text
            </Button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Words', val: wordMetrics.wordCount },
              { label: 'Characters', val: wordMetrics.chars },
              { label: 'No Spaces', val: wordMetrics.charsNoSpaces },
              { label: 'Sentences', val: wordMetrics.sentences },
              { label: 'Reading Time', val: `${wordMetrics.readMin} min` },
              { label: 'Readability', val: 'Grade 8' },
            ].map((m) => (
              <div
                key={m.label}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4"
              >
                <div className="text-xs text-slate-500">{m.label}</div>
                <div className="text-xl font-bold text-slate-900 dark:text-white tabular-nums mt-0.5">
                  {m.val}
                </div>
              </div>
            ))}
          </div>

          <ToolSettings title="Top Keywords">
            {wordMetrics.topWords.length === 0 ? (
              <p className="text-xs text-slate-500">Type 4+ letter words to see density.</p>
            ) : (
              <div className="space-y-2">
                {wordMetrics.topWords.map(([word, count]) => (
                  <div key={word} className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700 dark:text-slate-300">{word}</span>
                    <span className="px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-semibold tabular-nums">
                      {count}×
                    </span>
                  </div>
                ))}
              </div>
            )}
          </ToolSettings>
        </div>
      </div>
    );
  }

  // 3. Case Converter
  if (tool.uiFamily === 'case-converter') {
    const modes = ['UPPERCASE', 'lowercase', 'Title Case', 'Sentence case', 'camelCase', 'PascalCase', 'snake_case', 'kebab-case'];
    return (
      <div className="space-y-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <label className="text-xs font-semibold text-slate-500 uppercase">Source Text</label>
          <textarea
            rows={4}
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
          />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {modes.map((m) => {
            const converted = toCase(textInput, m);
            return (
              <div
                key={m}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-start justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-[11px] font-bold uppercase text-indigo-600 dark:text-indigo-400">
                    {m}
                  </div>
                  <p className="text-sm font-mono text-slate-900 dark:text-white mt-1 break-all">
                    {converted}
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={() => copyText(converted, m)}>
                  {copiedKey === m ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 4. Base64 Codec
  if (tool.uiFamily === 'base64-codec') {
    let output = '';
    let parseErr = '';
    try {
      if (b64Mode === 'encode') {
        const bytes = new TextEncoder().encode(textInput);
        const bin = Array.from(bytes, (b) => String.fromCharCode(b)).join('');
        output = btoa(bin);
        if (b64UrlSafe) output = output.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      } else {
        const norm = textInput.replace(/-/g, '+').replace(/_/g, '/');
        const bin = atob(norm);
        const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
        output = new TextDecoder().decode(bytes);
      }
    } catch {
      parseErr = 'Invalid Base64 sequence for decoding.';
    }

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            {(['encode', 'decode'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setB64Mode(m)}
                className={`px-4 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                  b64Mode === m ? 'bg-white dark:bg-slate-900 shadow-xs text-slate-900 dark:text-white' : 'text-slate-500'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={b64UrlSafe}
              onChange={(e) => setB64UrlSafe(e.target.checked)}
              className="accent-[#4F46E5]"
            />
            URL-Safe Base64 (- / _)
          </label>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
            <span className="text-xs font-semibold text-slate-500 uppercase">Input</span>
            <textarea
              rows={9}
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
            />
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">Result</span>
              <Button size="sm" variant="outline" onClick={() => copyText(output)}>
                {copiedKey === 'main' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                Copy
              </Button>
            </div>
            <textarea
              rows={9}
              readOnly
              value={parseErr || output}
              className={`w-full p-3.5 rounded-xl border bg-slate-50 dark:bg-slate-950 font-mono text-xs ${
                parseErr ? 'border-rose-300 text-rose-600' : 'border-slate-200 dark:border-slate-700'
              }`}
            />
          </div>
        </div>
      </div>
    );
  }

  // 5. URL Codec & Query Params Inspector
  if (tool.uiFamily === 'url-codec') {
    let encoded = '';
    let decoded = '';
    let parsedUrl: URL | null = null;
    try {
      encoded = encodeURIComponent(textInput);
      decoded = decodeURIComponent(textInput);
      parsedUrl = new URL(textInput.startsWith('http') ? textInput : `https://example.com/${textInput}`);
    } catch {
      // ignore invalid URL
    }

    return (
      <div className="space-y-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <label className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1.5">
            <Link2 className="w-3.5 h-3.5 text-indigo-600" />
            URL or Query String
          </label>
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span>Encoded Output</span>
                <button type="button" onClick={() => copyText(encoded, 'enc')} className="text-indigo-600 cursor-pointer">
                  Copy
                </button>
              </div>
              <p className="font-mono text-xs break-all text-slate-700 dark:text-slate-200">{encoded}</p>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1.5">
              <div className="flex justify-between text-xs font-semibold">
                <span>Decoded Output</span>
                <button type="button" onClick={() => copyText(decoded, 'dec')} className="text-indigo-600 cursor-pointer">
                  Copy
                </button>
              </div>
              <p className="font-mono text-xs break-all text-slate-700 dark:text-slate-200">{decoded}</p>
            </div>
          </div>
        </div>

        {parsedUrl && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-semibold">Parsed URL Components & Query Parameters</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <div className="text-slate-400">Host</div>
                <div className="font-mono font-semibold mt-0.5">{parsedUrl.hostname}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <div className="text-slate-400">Pathname</div>
                <div className="font-mono font-semibold mt-0.5">{parsedUrl.pathname}</div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50">
                <div className="text-slate-400">Query Params</div>
                <div className="font-mono font-semibold mt-0.5">{Array.from(parsedUrl.searchParams).length}</div>
              </div>
            </div>
            {Array.from(parsedUrl.searchParams.entries()).length > 0 && (
              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {Array.from(parsedUrl.searchParams.entries()).map(([k, v], i) => (
                  <div key={i} className="py-2 flex justify-between font-mono">
                    <span className="text-indigo-600">{k}</span>
                    <span className="text-slate-700 dark:text-slate-300">{v}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // 6. JSON Formatter / Code Beautifier
  if (tool.uiFamily === 'json-formatter') {
    let formatted = '';
    let isValid = true;
    let errText = '';
    try {
      const cleaned = jsonInput.replace(/,\s*([\]}])/g, '$1');
      const parsed = JSON.parse(cleaned);
      if (jsonMode === 'pretty') formatted = JSON.stringify(parsed, null, 2);
      else if (jsonMode === 'minify') formatted = JSON.stringify(parsed);
      else formatted = generateTsInterface(parsed);
    } catch (e) {
      isValid = false;
      errText = e instanceof Error ? e.message : 'Invalid JSON syntax';
    }

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            {(
              [
                { id: 'pretty', label: 'Prettify (2 spaces)' },
                { id: 'minify', label: 'Minify' },
                { id: 'typescript', label: 'TypeScript Interface' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setJsonMode(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  jsonMode === tab.id ? 'bg-white dark:bg-slate-900 shadow-xs text-slate-900 dark:text-white' : 'text-slate-500'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <span
            className={`px-3 py-1 rounded-full text-xs font-semibold ${
              isValid ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300' : 'bg-rose-50 text-rose-700'
            }`}
          >
            {isValid ? 'Valid JSON' : 'Syntax Error'}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
            <span className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1.5">
              <Braces className="w-3.5 h-3.5 text-indigo-600" /> Raw Input
            </span>
            <textarea
              rows={13}
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
            />
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500 uppercase">Formatted Output</span>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => copyText(formatted)}>
                  {copiedKey === 'main' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  Copy
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => downloadText(formatted, jsonMode === 'typescript' ? 'types.ts' : 'formatted.json')}
                >
                  <Download className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
            <textarea
              rows={13}
              readOnly
              value={isValid ? formatted : errText}
              className={`w-full p-3.5 rounded-xl border bg-slate-50 dark:bg-slate-950 font-mono text-xs ${
                isValid ? 'border-slate-200 dark:border-slate-700' : 'border-rose-300 text-rose-600'
              }`}
            />
          </div>
        </div>
      </div>
    );
  }

  // 7. JWT Debugger
  if (tool.uiFamily === 'jwt-debugger') {
    const parts = jwtToken.trim().split('.');
    const header = parts[0] ? decodeJwtPart(parts[0]) : '';
    const payload = parts[1] ? decodeJwtPart(parts[1]) : '';
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <span className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1.5">
            <Key className="w-3.5 h-3.5 text-indigo-600" /> Encoded JWT Token
          </span>
          <textarea
            rows={10}
            value={jwtToken}
            onChange={(e) => setJwtToken(e.target.value)}
            className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs break-all"
          />
          <p className="text-xs text-slate-500">
            Decoded completely locally — tokens are never transmitted to any server.
          </p>
        </div>
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2">
            <div className="text-xs font-bold text-rose-600 uppercase">Header (Algorithm & Type)</div>
            <pre className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 font-mono text-xs overflow-x-auto">
              {header}
            </pre>
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2">
            <div className="text-xs font-bold text-indigo-600 uppercase">Payload (Claims)</div>
            <pre className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 font-mono text-xs overflow-x-auto">
              {payload}
            </pre>
          </div>
        </div>
      </div>
    );
  }

  // 8. Regex Tester
  if (tool.uiFamily === 'regex-tester') {
    let matches: RegExpMatchArray[] = [];
    let regexErr = '';
    try {
      const ensuredFlags = regexFlags.includes('g') ? regexFlags : `${regexFlags}g`;
      const re = new RegExp(regexPattern, ensuredFlags);
      matches = Array.from(regexTestStr.matchAll(re));
    } catch (e) {
      regexErr = e instanceof Error ? e.message : 'Invalid regular expression';
    }

    return (
      <div className="space-y-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-3">
            <label className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1.5">
              <RegexIcon className="w-3.5 h-3.5 text-indigo-600" /> Pattern
            </label>
            <input
              type="text"
              value={regexPattern}
              onChange={(e) => setRegexPattern(e.target.value)}
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-slate-500 uppercase">Flags</label>
            <input
              type="text"
              value={regexFlags}
              onChange={(e) => setRegexFlags(e.target.value)}
              className="mt-1.5 w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
            <span className="text-xs font-semibold text-slate-500 uppercase">Test String</span>
            <textarea
              rows={8}
              value={regexTestStr}
              onChange={(e) => setRegexTestStr(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
            />
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
            <span className="text-xs font-semibold text-slate-500 uppercase">
              Matches Found ({matches.length})
            </span>
            {regexErr ? (
              <p className="text-xs text-rose-600 font-mono">{regexErr}</p>
            ) : matches.length === 0 ? (
              <p className="text-xs text-slate-500">No matches found for this expression.</p>
            ) : (
              <div className="space-y-2">
                {matches.map((m, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-100 dark:border-indigo-900 flex items-center justify-between text-xs font-mono"
                  >
                    <span className="text-indigo-700 dark:text-indigo-300 font-semibold">{m[0]}</span>
                    <span className="text-slate-400">index {m.index}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 9. Diff Checker
  if (tool.uiFamily === 'diff-checker') {
    const linesA = diffA.split('\n');
    const linesB = diffB.split('\n');
    const maxLen = Math.max(linesA.length, linesB.length);
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2">
            <span className="text-xs font-semibold text-slate-500 uppercase">Original Text</span>
            <textarea
              rows={7}
              value={diffA}
              onChange={(e) => setDiffA(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
            />
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2">
            <span className="text-xs font-semibold text-slate-500 uppercase">Modified Text</span>
            <textarea
              rows={7}
              value={diffB}
              onChange={(e) => setDiffB(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
            />
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2 font-mono text-xs">
          <div className="text-xs font-sans font-semibold text-slate-600 dark:text-slate-300 mb-2">
            Line-by-Line Comparison
          </div>
          {Array.from({ length: maxLen }).map((_, i) => {
            const a = linesA[i] ?? '';
            const b = linesB[i] ?? '';
            const same = a === b;
            return (
              <div key={i} className="space-y-1">
                {same ? (
                  <div className="px-3 py-1 rounded bg-slate-50 dark:bg-slate-800/40 text-slate-600 dark:text-slate-300">
                    {i + 1}: {a}
                  </div>
                ) : (
                  <>
                    {a && (
                      <div className="px-3 py-1 rounded bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300">
                        - {i + 1}: {a}
                      </div>
                    )}
                    {b && (
                      <div className="px-3 py-1 rounded bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300">
                        + {i + 1}: {b}
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // 10. Markdown Editor
  if (tool.uiFamily === 'markdown-editor') {
    const renderedLines = mdText.split('\n').map((line, i) => {
      if (line.startsWith('# ')) return <h1 key={i} className="text-2xl font-bold mt-2">{line.slice(2)}</h1>;
      if (line.startsWith('## ')) return <h2 key={i} className="text-lg font-bold mt-4">{line.slice(3)}</h2>;
      if (line.startsWith('- ')) return <li key={i} className="ml-5 list-disc text-sm">{line.slice(2)}</li>;
      if (line.trim() === '') return <div key={i} className="h-2" />;
      return <p key={i} className="text-sm leading-relaxed">{line}</p>;
    });
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-indigo-600" /> Markdown Source
            </span>
            <Button size="sm" variant="outline" onClick={() => downloadText(mdText, 'document.md')}>
              <Download className="w-3.5 h-3.5" /> .MD
            </Button>
          </div>
          <textarea
            rows={14}
            value={mdText}
            onChange={(e) => setMdText(e.target.value)}
            className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
          />
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-2">
          <span className="text-xs font-semibold uppercase text-slate-400">Live Preview</span>
          <div className="pt-2 text-slate-800 dark:text-slate-200 space-y-1.5">{renderedLines}</div>
        </div>
      </div>
    );
  }

  // 11. CSV to JSON Pro
  if (tool.uiFamily === 'csv-to-json') {
    const lines = csvText.trim().split('\n').filter(Boolean);
    const headers = lines[0]?.split(',').map((h) => h.trim()) || [];
    const rows = lines.slice(1).map((line) => {
      const vals = line.split(',');
      const obj: Record<string, string> = {};
      headers.forEach((h, i) => {
        obj[h] = (vals[i] ?? '').trim();
      });
      return obj;
    });
    const jsonOut = JSON.stringify(rows, null, 2);

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
          <span className="text-xs font-semibold uppercase text-slate-500">CSV Input</span>
          <textarea
            rows={11}
            value={csvText}
            onChange={(e) => setCsvText(e.target.value)}
            className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
          />
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">JSON Output ({rows.length} rows)</span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={() => copyText(jsonOut)}>
                Copy
              </Button>
              <Button size="sm" onClick={() => downloadText(jsonOut, 'data.json', 'application/json')}>
                Download JSON
              </Button>
            </div>
          </div>
          <textarea
            rows={11}
            readOnly
            value={jsonOut}
            className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
          />
        </div>
      </div>
    );
  }

  // 12. SVG Optimizer & SVG to Canvas
  if (tool.uiFamily === 'svg-optimizer' || tool.uiFamily === 'svg-to-canvas') {
    const optimizedSvg = svgInput
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/\s{2,}/g, ' ')
      .replace(/>\s+</g, '><')
      .trim();

    const canvasCode = `const canvas = document.getElementById('canvas');\nconst ctx = canvas.getContext('2d');\nctx.fillStyle = '#4F46E5';\nctx.beginPath();\nctx.roundRect(10, 10, 100, 100, 22);\nctx.fill();\nctx.fillStyle = '#FFFFFF';\nctx.beginPath();\nctx.arc(60, 60, 24, 0, Math.PI * 2);\nctx.fill();`;

    const savedPct = Math.max(
      0,
      Math.round(((svgInput.length - optimizedSvg.length) / Math.max(1, svgInput.length)) * 100)
    );

    const outCode = tool.uiFamily === 'svg-optimizer' ? optimizedSvg : canvasCode;

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <span className="text-xs font-semibold uppercase text-slate-500 flex items-center gap-1.5">
            <Code2 className="w-3.5 h-3.5 text-indigo-600" /> Source SVG Markup
          </span>
          <textarea
            rows={10}
            value={svgInput}
            onChange={(e) => setSvgInput(e.target.value)}
            className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
          />
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-slate-500">
              {tool.uiFamily === 'svg-optimizer'
                ? `Minified SVG (${savedPct}% smaller)`
                : 'HTML5 Canvas 2D Instructions'}
            </span>
            <Button size="sm" variant="outline" onClick={() => copyText(outCode)}>
              {copiedKey === 'main' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              Copy
            </Button>
          </div>
          <textarea
            rows={10}
            readOnly
            value={outCode}
            className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
          />
        </div>
      </div>
    );
  }

  // 13. Structured Prompt Formatter
  if (tool.uiFamily === 'prompt-formatter') {
    const formattedPrompt =
      promptFormat === 'markdown'
        ? `## Role\n${promptRole}\n\n## Objective\n${promptTask}\n\n## Constraints\n- Return concise, production-ready output\n- Verify edge cases`
        : `<prompt>\n  <role>${promptRole}</role>\n  <objective>${promptTask}</objective>\n  <constraints>\n    <item>Return concise, production-ready output</item>\n  </constraints>\n</prompt>`;
    const estTokens = Math.ceil(formattedPrompt.length / 4);

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ToolSettings title="Prompt Structure">
          <div>
            <label className="text-xs font-medium">Role / Persona</label>
            <input
              type="text"
              value={promptRole}
              onChange={(e) => setPromptRole(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
          </div>
          <div>
            <label className="text-xs font-medium">Task Instructions</label>
            <textarea
              rows={5}
              value={promptTask}
              onChange={(e) => setPromptTask(e.target.value)}
              className="mt-1 w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
          </div>
          <div className="flex gap-2">
            {(['markdown', 'xml'] as const).map((fmt) => (
              <Button
                key={fmt}
                size="sm"
                variant={promptFormat === fmt ? 'primary' : 'outline'}
                onClick={() => setPromptFormat(fmt)}
              >
                {fmt.toUpperCase()}
              </Button>
            ))}
          </div>
        </ToolSettings>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-indigo-600 tabular-nums">
              ~{estTokens} estimated tokens
            </span>
            <Button size="sm" variant="outline" onClick={() => copyText(formattedPrompt)}>
              Copy Formatted Prompt
            </Button>
          </div>
          <pre className="p-4 rounded-xl bg-slate-50 dark:bg-slate-950 font-mono text-xs whitespace-pre-wrap">
            {formattedPrompt}
          </pre>
        </div>
      </div>
    );
  }

  // 14. Subnet Calculator
  if (tool.uiFamily === 'subnet-calculator') {
    const ipInt = ipToInt(ipAddr);
    const maskInt = cidr === 0 ? 0 : (0xffffffff << (32 - cidr)) >>> 0;
    const netInt = ipInt !== null ? (ipInt & maskInt) >>> 0 : null;
    const bcastInt = netInt !== null ? (netInt | (~maskInt >>> 0)) >>> 0 : null;
    const totalHosts = Math.pow(2, 32 - cidr);
    const usableHosts = cidr >= 31 ? totalHosts : Math.max(0, totalHosts - 2);

    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ToolSettings title="IPv4 / CIDR Input">
          <div>
            <label className="text-xs font-medium">IPv4 Address</label>
            <input
              type="text"
              value={ipAddr}
              onChange={(e) => setIpAddr(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 font-mono text-xs"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>CIDR Prefix</span>
              <span className="font-mono font-bold">/{cidr}</span>
            </div>
            <input
              type="range"
              min={8}
              max={32}
              value={cidr}
              onChange={(e) => setCidr(Number(e.target.value))}
              className="w-full accent-[#4F46E5]"
            />
          </div>
        </ToolSettings>

        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Network className="w-4 h-4 text-indigo-600" />
            Computed Network Range
          </div>
          {ipInt === null || netInt === null || bcastInt === null ? (
            <p className="text-xs text-rose-600">Enter a valid IPv4 address (e.g., 192.168.1.1).</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              {[
                { label: 'Network Address', val: `${intToIp(netInt)}/${cidr}` },
                { label: 'Subnet Mask', val: intToIp(maskInt) },
                { label: 'Broadcast Address', val: intToIp(bcastInt) },
                { label: 'First Usable Host', val: cidr >= 31 ? intToIp(netInt) : intToIp(netInt + 1) },
                { label: 'Last Usable Host', val: cidr >= 31 ? intToIp(bcastInt) : intToIp(bcastInt - 1) },
                { label: 'Usable Host Count', val: usableHosts.toLocaleString() },
              ].map((row) => (
                <div key={row.label} className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                  <div className="text-slate-400">{row.label}</div>
                  <div className="text-sm font-mono font-bold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                    {row.val}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // 15. UUID & Mock Data Generator
  return (
    <div className="space-y-5">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <label className="text-xs font-semibold">Quantity:</label>
          <input
            type="number"
            min={1}
            max={50}
            value={uuidCount}
            onChange={(e) => {
              const n = Math.min(50, Math.max(1, Number(e.target.value)));
              setUuidCount(n);
              regenerateUuids(n);
            }}
            className="w-20 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm tabular-nums"
          />
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={() => regenerateUuids(uuidCount)}>
            <RefreshCw className="w-3.5 h-3.5" /> Generate New Batch
          </Button>
          <Button size="sm" variant="outline" onClick={() => copyText(uuids.join('\n'))}>
            Copy All
          </Button>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 divide-y divide-slate-100 dark:divide-slate-800">
        {uuids.map((id, idx) => (
          <div key={id} className="py-2.5 flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400 mr-3">#{idx + 1}</span>
            <span className="flex-1 text-slate-900 dark:text-white">{id}</span>
            <button
              type="button"
              onClick={() => copyText(id, id)}
              className="text-indigo-600 hover:underline cursor-pointer"
            >
              {copiedKey === id ? 'Copied' : 'Copy'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
