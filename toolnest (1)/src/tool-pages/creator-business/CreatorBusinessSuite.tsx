import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Check,
  Copy,
  Download,
  FileSignature,
  Hash,
  Layers3,
  MonitorPlay,
  Palette,
  Pause,
  Play,
  Plus,
  Printer,
  RefreshCw,
  Trash2,
  Youtube,
} from 'lucide-react';
import { ToolItem } from '../../data/tools';
import { ToolSettings } from '../../components/tools/ToolSettings';
import { Button } from '../../components/common/Button';
import { downloadText } from '../../utils/download';
import { useApp } from '../../context/AppContext';

function randomHex(): string {
  return (
    '#' +
    Math.floor(Math.random() * 0xffffff)
      .toString(16)
      .padStart(6, '0')
      .toUpperCase()
  );
}

function shiftSrtTimestamp(ts: string, deltaMs: number): string {
  const match = ts.match(/(\d+):(\d+):(\d+)[,.](\d+)/);
  if (!match) return ts;
  const h = Number(match[1]);
  const m = Number(match[2]);
  const s = Number(match[3]);
  const ms = Number(match[4]);
  const totalMs = Math.max(0, ((h * 3600 + m * 60 + s) * 1000 + ms) + deltaMs);
  const nh = Math.floor(totalMs / 3600000);
  const nm = Math.floor((totalMs % 3600000) / 60000);
  const ns = Math.floor((totalMs % 60000) / 1000);
  const nms = totalMs % 1000;
  return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}:${String(ns).padStart(2, '0')},${String(nms).padStart(3, '0')}`;
}

export const CreatorBusinessSuite: React.FC<{ tool: ToolItem }> = ({ tool }) => {
  const { addHistoryEntry } = useApp();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copy = (val: string, key = 'main') => {
    navigator.clipboard.writeText(val).catch(() => {});
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1500);
    addHistoryEntry(tool.id, `Copied ${tool.name} output`);
  };

  // Hashtag Generator
  const [topic, setTopic] = useState('web design');
  const [selectedTags, setSelectedTags] = useState<string[]>(['#webdesign', '#uidesign', '#frontend', '#react']);

  // YouTube Title & Thumbnail
  const [ytTitle, setYtTitle] = useState('How I Built 100+ Privacy-First Browser Tools Without Any Backend Wait');
  const [ytDesc, setYtDesc] = useState(
    'Discover how modern WebAssembly and HTML5 Canvas APIs unlock instant local PDF, image, and developer workflows.'
  );
  const [ytChannel, setYtChannel] = useState('ToolNest Creators');
  const [thumbPreview, setThumbPreview] = useState('/src/assets/images/sample_landscape_desk_1796913661184.jpg');

  // Subtitle Editor / Shifter / SRT to Text
  const [srtRaw, setSrtRaw] = useState(
    '1\n00:00:01,000 --> 00:00:04,500\nWelcome back to the ToolNest browser studio.\n\n2\n00:00:04,700 --> 00:00:08,200\nToday we are editing captions locally with zero uploads.'
  );
  const [shiftMs, setShiftMs] = useState(1500);

  // Teleprompter
  const [scriptText, setScriptText] = useState(
    'Welcome back everyone.\n\nIn today’s walkthrough we are exploring how client-side web tools keep sensitive documents on your device while delivering instant speed.\n\nLet’s jump straight into the workspace and run our first workflow together.'
  );
  const [wpm, setWpm] = useState(130);
  const [fontSizePx, setFontSizePx] = useState(32);
  const [mirrorX, setMirrorX] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const [scrollPos, setScrollPos] = useState(0);

  // Color Palette
  const [swatches, setSwatches] = useState([
    { hex: '#4F46E5', locked: false },
    { hex: '#0EA5E9', locked: false },
    { hex: '#10B981', locked: false },
    { hex: '#F59E0B', locked: false },
    { hex: '#1E293B', locked: false },
  ]);

  // CSS Gradient Studio
  const [gradStart, setGradStart] = useState('#4F46E5');
  const [gradEnd, setGradEnd] = useState('#06B6D4');
  const [gradAngle, setGradAngle] = useState(135);

  // Shadow Designer
  const [shX, setShX] = useState(0);
  const [shY, setShY] = useState(18);
  const [shBlur, setShBlur] = useState(40);
  const [shOpacity, setShOpacity] = useState(0.16);

  // Invoice Generator
  const [invCompany, setInvCompany] = useState('ToolNest Studio LLC');
  const [invClient, setInvClient] = useState('Northstar Digital Inc.');
  const [invNumber, setInvNumber] = useState('INV-2026-042');
  const [invTaxRate, setInvTaxRate] = useState(10);
  const [invItems, setInvItems] = useState([
    { desc: 'Frontend Architecture & Component Library', qty: 1, rate: 2400 },
    { desc: 'Interactive Tool Suite Implementation', qty: 2, rate: 850 },
  ]);

  // Startup ROI Estimator
  const [initialSpend, setInitialSpend] = useState(25000);
  const [monthlyRev, setMonthlyRev] = useState(6500);
  const [monthlyCost, setMonthlyCost] = useState(2200);

  // NDA Maker
  const [ndaPartyA, setNdaPartyA] = useState('Northstar Holdings Inc.');
  const [ndaPartyB, setNdaPartyB] = useState('Alex Morgan Consulting');
  const [ndaState, setNdaState] = useState('Delaware');
  const [ndaYears, setNdaYears] = useState(3);

  useEffect(() => {
    if (tool.uiFamily !== 'teleprompter' || !isScrolling) return;
    const interval = setInterval(() => {
      setScrollPos((p) => (p > 420 ? 0 : p + Math.max(1, Math.round(wpm / 60))));
    }, 50);
    return () => clearInterval(interval);
  }, [tool.uiFamily, isScrolling, wpm]);

  // 1. Hashtag Generator
  if (tool.uiFamily === 'hashtag-generator') {
    const cleanSlug = topic.toLowerCase().replace(/[^a-z0-9]/g, '') || 'creative';
    const generated = [
      `#${cleanSlug}`,
      `#${cleanSlug}tips`,
      `#${cleanSlug}community`,
      '#buildinpublic',
      '#productdesign',
      '#uidesign',
      '#webdev',
      '#creatoreconomy',
      '#productivity',
      '#workflow',
      '#digitaltools',
      '#minimalism',
    ];
    return (
      <div className="space-y-5">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-wrap gap-3 items-center justify-between">
          <div className="flex items-center gap-2 flex-1 min-w-[220px]">
            <Hash className="w-4 h-4 text-indigo-600" />
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Enter niche or topic..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm"
            />
          </div>
          <Button size="sm" onClick={() => copy(selectedTags.join(' '))}>
            {copiedKey === 'main' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            Copy Selected ({selectedTags.length})
          </Button>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 flex flex-wrap gap-2">
          {generated.map((tag) => {
            const active = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                type="button"
                onClick={() =>
                  setSelectedTags((prev) =>
                    prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
                  )
                }
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                  active
                    ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 2 & 3. YouTube Thumbnail & Title Checker
  if (tool.uiFamily === 'youtube-thumbnail' || tool.uiFamily === 'youtube-title-checker') {
    const titleLen = ytTitle.length;
    const isOptimal = titleLen > 20 && titleLen <= 60;
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ToolSettings title="Video Metadata">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Video Title</span>
              <span className={`font-bold tabular-nums ${isOptimal ? 'text-emerald-600' : 'text-amber-600'}`}>
                {titleLen} / 60 chars
              </span>
            </div>
            <input
              type="text"
              value={ytTitle}
              onChange={(e) => setYtTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
          </div>
          <div>
            <label className="text-xs">Channel Name</label>
            <input
              type="text"
              value={ytChannel}
              onChange={(e) => setYtChannel(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
          </div>
          <div>
            <label className="text-xs">Description Snippet</label>
            <textarea
              rows={3}
              value={ytDesc}
              onChange={(e) => setYtDesc(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
          </div>
          <div>
            <label className="text-xs">Upload Custom 16:9 Thumbnail</label>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setThumbPreview(URL.createObjectURL(f));
              }}
              className="mt-1 w-full text-xs"
            />
          </div>
        </ToolSettings>

        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Youtube className="w-4 h-4 text-rose-600" />
            Live YouTube Home Feed Simulation
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2.5">
              <div className="relative rounded-xl overflow-hidden aspect-video bg-slate-900">
                <img src={thumbPreview} alt="Your thumbnail" className="w-full h-full object-cover" />
                <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-white text-[11px] font-semibold">
                  10:24
                </span>
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2">
                  {ytTitle}
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">{ytChannel} · 48K views · 3 hours ago</p>
              </div>
            </div>
            <div className="space-y-2.5 opacity-75">
              <div className="relative rounded-xl overflow-hidden aspect-video bg-slate-800">
                <img
                  src="/src/assets/images/sample_product_shoe_1796913661138.jpg"
                  alt="Benchmark"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-2 right-2 px-1.5 py-0.5 rounded bg-black/80 text-white text-[11px] font-semibold">
                  8:15
                </span>
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white line-clamp-2">
                  Competing Video Benchmark in Home Feed
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">Creator Benchmark · 112K views · 1 day ago</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 4, 5, 6. Subtitle Editor, Shifter, and SRT to Text
  if (
    tool.uiFamily === 'subtitle-editor' ||
    tool.uiFamily === 'subtitle-shifter' ||
    tool.uiFamily === 'srt-to-text'
  ) {
    const shiftedSrt = srtRaw.replace(/\d{2}:\d{2}:\d{2}[,.]\d{3}/g, (ts) =>
      shiftSrtTimestamp(ts, shiftMs)
    );
    const plainProse = srtRaw
      .split('\n')
      .filter((line) => line.trim() !== '' && !/^\d+$/.test(line.trim()) && !line.includes('-->'))
      .join(' ');
    const outputVal =
      tool.uiFamily === 'subtitle-shifter'
        ? shiftedSrt
        : tool.uiFamily === 'srt-to-text'
        ? plainProse
        : srtRaw;

    return (
      <div className="space-y-5">
        {tool.uiFamily === 'subtitle-shifter' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs font-semibold">Time Offset (Milliseconds, negative delays earlier):</span>
            <input
              type="number"
              step={250}
              value={shiftMs}
              onChange={(e) => setShiftMs(Number(e.target.value))}
              className="w-36 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-sm tabular-nums"
            />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
            <span className="text-xs font-semibold uppercase text-slate-500">SRT / WebVTT Input</span>
            <textarea
              rows={11}
              value={srtRaw}
              onChange={(e) => setSrtRaw(e.target.value)}
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
            />
          </div>
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase text-slate-500">
                {tool.uiFamily === 'srt-to-text' ? 'Clean Transcript Prose' : 'Synchronized Subtitle Output'}
              </span>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => copy(outputVal)}>
                  Copy
                </Button>
                <Button
                  size="sm"
                  onClick={() =>
                    downloadText(
                      outputVal,
                      tool.uiFamily === 'srt-to-text' ? 'transcript.txt' : 'subtitles.srt'
                    )
                  }
                >
                  <Download className="w-3.5 h-3.5" /> Export
                </Button>
              </div>
            </div>
            <textarea
              rows={11}
              readOnly
              value={outputVal}
              className="w-full p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 font-mono text-xs"
            />
          </div>
        </div>
      </div>
    );
  }

  // 7. Teleprompter Studio
  if (tool.uiFamily === 'teleprompter') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-950 text-white rounded-2xl p-6 h-80 overflow-hidden relative border border-slate-800">
            <div className="absolute top-1/2 left-0 right-0 h-12 -translate-y-1/2 border-y border-indigo-500/40 pointer-events-none" />
            <div
              className="transition-transform duration-100 leading-relaxed font-semibold text-center"
              style={{
                fontSize: `${fontSizePx}px`,
                transform: `translateY(-${scrollPos}px) scaleX(${mirrorX ? -1 : 1})`,
              }}
            >
              {scriptText.split('\n').map((line, i) => (
                <p key={i} className="mb-4">
                  {line}
                </p>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-2">
            <label className="text-xs font-semibold uppercase text-slate-500">Edit Script</label>
            <textarea
              rows={4}
              value={scriptText}
              onChange={(e) => setScriptText(e.target.value)}
              className="w-full p-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs"
            />
          </div>
        </div>

        <ToolSettings title="Teleprompter Controls">
          <div className="flex gap-2">
            <Button className="w-full" onClick={() => setIsScrolling((s) => !s)}>
              {isScrolling ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isScrolling ? 'Pause Scroll' : 'Start Prompt'}
            </Button>
            <Button variant="outline" onClick={() => setScrollPos(0)}>
              Reset
            </Button>
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Speed</span>
              <span className="font-bold tabular-nums">{wpm} WPM</span>
            </div>
            <input
              type="range"
              min={60}
              max={240}
              value={wpm}
              onChange={(e) => setWpm(Number(e.target.value))}
              className="w-full accent-[#4F46E5]"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Font Size</span>
              <span className="font-bold tabular-nums">{fontSizePx}px</span>
            </div>
            <input
              type="range"
              min={20}
              max={54}
              value={fontSizePx}
              onChange={(e) => setFontSizePx(Number(e.target.value))}
              className="w-full accent-[#4F46E5]"
            />
          </div>
          <label className="flex items-center gap-2 text-xs">
            <input
              type="checkbox"
              checked={mirrorX}
              onChange={(e) => setMirrorX(e.target.checked)}
              className="accent-[#4F46E5]"
            />
            Mirror horizontally (Beam splitter rig)
          </label>
        </ToolSettings>
      </div>
    );
  }

  // 8. Color Palette Generator
  if (tool.uiFamily === 'color-palette') {
    const cssExport = swatches.map((s, i) => `--color-brand-${i + 1}: ${s.hex};`).join('\n');
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4">
          <span className="text-sm font-semibold flex items-center gap-2">
            <Palette className="w-4 h-4 text-indigo-600" /> 5-Swatch Brand Palette
          </span>
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() =>
                setSwatches((prev) => prev.map((s) => (s.locked ? s : { ...s, hex: randomHex() })))
              }
            >
              <RefreshCw className="w-3.5 h-3.5" /> Generate Palette
            </Button>
            <Button size="sm" variant="outline" onClick={() => copy(cssExport)}>
              Copy CSS Vars
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {swatches.map((s, i) => (
            <div
              key={i}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden"
            >
              <div className="h-36" style={{ backgroundColor: s.hex }} />
              <div className="p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold">{s.hex}</span>
                  <button type="button" onClick={() => copy(s.hex, s.hex)} className="text-xs text-indigo-600 cursor-pointer">
                    Copy
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setSwatches((prev) =>
                      prev.map((item, idx) => (idx === i ? { ...item, locked: !item.locked } : item))
                    )
                  }
                  className="w-full py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold cursor-pointer"
                >
                  {s.locked ? 'Locked' : 'Lock Swatch'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 9 & 10. CSS Gradient Studio & Shadow Designer
  if (tool.uiFamily === 'css-gradient' || tool.uiFamily === 'shadow-designer') {
    const gradCss = `background: linear-gradient(${gradAngle}deg, ${gradStart} 0%, ${gradEnd} 100%);`;
    const shadowVal = `${shX}px ${shY}px ${shBlur}px rgba(15, 23, 42, ${shOpacity})`;
    const shadowCss = `box-shadow: ${shadowVal};`;
    const codeSnippet = tool.uiFamily === 'css-gradient' ? gradCss : shadowCss;

    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ToolSettings title={tool.uiFamily === 'css-gradient' ? 'Gradient Stops' : 'Elevation Parameters'}>
          {tool.uiFamily === 'css-gradient' ? (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs">Start Color</label>
                  <input
                    type="color"
                    value={gradStart}
                    onChange={(e) => setGradStart(e.target.value)}
                    className="mt-1 w-full h-10 rounded-xl cursor-pointer"
                  />
                </div>
                <div>
                  <label className="text-xs">End Color</label>
                  <input
                    type="color"
                    value={gradEnd}
                    onChange={(e) => setGradEnd(e.target.value)}
                    className="mt-1 w-full h-10 rounded-xl cursor-pointer"
                  />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>Angle</span>
                  <span className="tabular-nums">{gradAngle}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={360}
                  value={gradAngle}
                  onChange={(e) => setGradAngle(Number(e.target.value))}
                  className="w-full accent-[#4F46E5]"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>Offset Y</span>
                  <span>{shY}px</span>
                </div>
                <input type="range" min={-20} max={60} value={shY} onChange={(e) => setShY(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>Blur Radius</span>
                  <span>{shBlur}px</span>
                </div>
                <input type="range" min={0} max={90} value={shBlur} onChange={(e) => setShBlur(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>Opacity</span>
                  <span>{Math.round(shOpacity * 100)}%</span>
                </div>
                <input type="range" min={0.05} max={0.5} step={0.01} value={shOpacity} onChange={(e) => setShOpacity(Number(e.target.value))} className="w-full accent-[#4F46E5]" />
              </div>
            </>
          )}
        </ToolSettings>

        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="h-56 rounded-2xl flex items-center justify-center bg-slate-100 dark:bg-slate-800">
            {tool.uiFamily === 'css-gradient' ? (
              <div
                className="w-full h-full rounded-2xl"
                style={{ background: `linear-gradient(${gradAngle}deg, ${gradStart} 0%, ${gradEnd} 100%)` }}
              />
            ) : (
              <div
                className="w-44 h-32 rounded-2xl bg-white dark:bg-slate-900 flex items-center justify-center text-xs font-semibold"
                style={{ boxShadow: shadowVal }}
              >
                <Layers3 className="w-5 h-5 text-indigo-600 mr-2" /> Elevated Card
              </div>
            )}
          </div>
          <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-slate-950 text-emerald-400 font-mono text-xs">
            <span className="truncate">{codeSnippet}</span>
            <Button size="sm" variant="outline" onClick={() => copy(codeSnippet)}>
              Copy CSS
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // 11. Invoice Generator
  if (tool.uiFamily === 'invoice-generator') {
    const subtotal = invItems.reduce((sum, item) => sum + item.qty * item.rate, 0);
    const tax = subtotal * (invTaxRate / 100);
    const total = subtotal + tax;

    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ToolSettings title="Invoice Details">
          <div>
            <label className="text-xs">From Business</label>
            <input
              type="text"
              value={invCompany}
              onChange={(e) => setInvCompany(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
          </div>
          <div>
            <label className="text-xs">Bill To Client</label>
            <input
              type="text"
              value={invClient}
              onChange={(e) => setInvClient(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-xs">Invoice #</label>
              <input
                type="text"
                value={invNumber}
                onChange={(e) => setInvNumber(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
            </div>
            <div>
              <label className="text-xs">Tax (%)</label>
              <input
                type="number"
                value={invTaxRate}
                onChange={(e) => setInvTaxRate(Number(e.target.value))}
                className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
              />
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="w-full"
            onClick={() => setInvItems([...invItems, { desc: 'Additional Consulting Hour', qty: 1, rate: 150 }])}
          >
            <Plus className="w-3.5 h-3.5" /> Add Line Item
          </Button>
        </ToolSettings>

        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
            <div>
              <div className="text-lg font-extrabold text-slate-900 dark:text-white">{invCompany}</div>
              <div className="text-xs text-slate-500 mt-1">Billed to: {invClient}</div>
            </div>
            <div className="text-right">
              <div className="text-xs font-bold uppercase text-indigo-600">{invNumber}</div>
              <Button size="sm" variant="outline" className="mt-2" onClick={() => window.print()}>
                <Printer className="w-3.5 h-3.5" /> Print / Save PDF
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            {invItems.map((item, idx) => (
              <div key={idx} className="grid grid-cols-12 gap-2 items-center text-xs">
                <input
                  type="text"
                  value={item.desc}
                  onChange={(e) =>
                    setInvItems(invItems.map((it, i) => (i === idx ? { ...it, desc: e.target.value } : it)))
                  }
                  className="col-span-6 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950"
                />
                <input
                  type="number"
                  value={item.qty}
                  onChange={(e) =>
                    setInvItems(invItems.map((it, i) => (i === idx ? { ...it, qty: Number(e.target.value) } : it)))
                  }
                  className="col-span-2 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 tabular-nums"
                />
                <input
                  type="number"
                  value={item.rate}
                  onChange={(e) =>
                    setInvItems(invItems.map((it, i) => (i === idx ? { ...it, rate: Number(e.target.value) } : it)))
                  }
                  className="col-span-3 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 tabular-nums"
                />
                <button
                  type="button"
                  onClick={() => setInvItems(invItems.filter((_, i) => i !== idx))}
                  className="col-span-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end text-xs tabular-nums">
            <div className="w-56 space-y-1.5">
              <div className="flex justify-between text-slate-500">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Tax ({invTaxRate}%)</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-slate-900 dark:text-white pt-1 border-t border-slate-100 dark:border-slate-800">
                <span>Total Due</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 12. Startup ROI Estimator
  if (tool.uiFamily === 'startup-roi') {
    const monthlyNet = monthlyRev - monthlyCost;
    const annualNet = monthlyNet * 12 - initialSpend;
    const paybackMonths = monthlyNet > 0 ? Math.ceil(initialSpend / monthlyNet) : 99;
    const roiPct = initialSpend > 0 ? ((annualNet / initialSpend) * 100).toFixed(1) : '0';
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <ToolSettings title="Financial Assumptions">
          <div>
            <label className="text-xs">Initial Investment ($)</label>
            <input
              type="number"
              value={initialSpend}
              onChange={(e) => setInitialSpend(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs">Projected Monthly Revenue ($)</label>
            <input
              type="number"
              value={monthlyRev}
              onChange={(e) => setMonthlyRev(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="text-xs">Monthly Operating Cost ($)</label>
            <input
              type="number"
              value={monthlyCost}
              onChange={(e) => setMonthlyCost(Number(e.target.value))}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums"
            />
          </div>
        </ToolSettings>

        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <BarChart3 className="w-4 h-4 text-emerald-600" /> 12-Month Forecast Summary
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 tabular-nums">
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/40">
              <div className="text-xs text-emerald-700">12-Mo Net ROI</div>
              <div className="text-2xl font-bold text-emerald-700 mt-1">{roiPct}%</div>
            </div>
            <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/40">
              <div className="text-xs text-indigo-600">Payback Period</div>
              <div className="text-2xl font-bold text-[#4F46E5] mt-1">{paybackMonths} months</div>
            </div>
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <div className="text-xs text-slate-400">Monthly Net Cashflow</div>
              <div className="text-2xl font-bold mt-1">${monthlyNet.toLocaleString()}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // 13. Fast NDA PDF Maker
  const ndaDocument = `MUTUAL NON-DISCLOSURE AGREEMENT\n\nThis Non-Disclosure Agreement ("Agreement") is entered into between ${ndaPartyA} ("Disclosing Party") and ${ndaPartyB} ("Receiving Party") for the purpose of evaluating a potential business collaboration.\n\n1. Confidential Information: Includes all technical specifications, pricing, roadmaps, and proprietary workflows disclosed by either party.\n2. Term: The obligations of confidentiality shall remain in effect for ${ndaYears} year(s) from the execution date.\n3. Governing Law: This Agreement shall be governed by the laws of the State of ${ndaState}.\n\nAgreed & Accepted:\n___________________________          ___________________________\n${ndaPartyA}                         ${ndaPartyB}`;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <ToolSettings title="NDA Clauses">
        <div>
          <label className="text-xs">Party A (Company)</label>
          <input
            type="text"
            value={ndaPartyA}
            onChange={(e) => setNdaPartyA(e.target.value)}
            className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
          />
        </div>
        <div>
          <label className="text-xs">Party B (Recipient)</label>
          <input
            type="text"
            value={ndaPartyB}
            onChange={(e) => setNdaPartyB(e.target.value)}
            className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
          />
        </div>
        <div>
          <label className="text-xs">Governing Jurisdiction</label>
          <input
            type="text"
            value={ndaState}
            onChange={(e) => setNdaState(e.target.value)}
            className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
          />
        </div>
        <div>
          <label className="text-xs">Confidentiality Term (Years)</label>
          <input
            type="number"
            min={1}
            max={10}
            value={ndaYears}
            onChange={(e) => setNdaYears(Number(e.target.value))}
            className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
          />
        </div>
      </ToolSettings>

      <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold flex items-center gap-2">
            <FileSignature className="w-4 h-4 text-indigo-600" /> Printable NDA Draft
          </span>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={() => downloadText(ndaDocument, 'Mutual_NDA_Draft.txt')}>
              <Download className="w-3.5 h-3.5" /> .TXT
            </Button>
            <Button size="sm" onClick={() => window.print()}>
              <Printer className="w-3.5 h-3.5" /> Print / PDF
            </Button>
          </div>
        </div>
        <pre className="p-5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 font-serif text-xs leading-relaxed whitespace-pre-wrap text-slate-800 dark:text-slate-200">
          {ndaDocument}
        </pre>
      </div>
    </div>
  );
};
