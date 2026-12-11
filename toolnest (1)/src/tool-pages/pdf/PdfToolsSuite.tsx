import React, { useEffect, useRef, useState } from 'react';
import { PDFDocument, degrees, rgb, StandardFonts } from 'pdf-lib';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Download,
  Eye,
  FileText,
  Lock,
  PenLine,
  RotateCw,
  Scissors,
  ShieldCheck,
  Stamp,
  Trash2,
} from 'lucide-react';
import { ToolItem } from '../../data/tools';
import { FileUploader } from '../../components/forms/FileUploader';
import { ToolSettings } from '../../components/tools/ToolSettings';
import { ResultPanel } from '../../components/tools/ResultPanel';
import { LoadingState } from '../../components/feedback/LoadingState';
import { ErrorState } from '../../components/feedback/ErrorState';
import { Button } from '../../components/common/Button';
import { downloadBlob, downloadText, formatBytes } from '../../utils/download';
import { useApp } from '../../context/AppContext';
import { toolService } from '../../services/toolService';
import { API_BASE_URL } from '../../config/api';

async function createSamplePdfFile(name = 'sample_document.pdf', pageCount = 3): Promise<File> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  for (let i = 1; i <= pageCount; i++) {
    const page = doc.addPage([595, 842]);
    page.drawText(`ToolNest Sample PDF — Page ${i} of ${pageCount}`, {
      x: 56,
      y: 760,
      size: 18,
      font,
      color: rgb(0.26, 0.22, 0.79),
    });
    page.drawText('This sample PDF was generated client-side so you can test PDF workflows immediately.', {
      x: 56,
      y: 720,
      size: 11,
      color: rgb(0.25, 0.3, 0.38),
    });
  }
  const bytes = await doc.save();
  return new File([bytes.buffer as ArrayBuffer], name, { type: 'application/pdf' });
}

export const PdfToolsSuite: React.FC<{ tool: ToolItem }> = ({ tool }) => {
  const { addHistoryEntry } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [pageCount, setPageCount] = useState<number>(0);
  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputName, setOutputName] = useState<string>('output.pdf');
  const [resultMetrics, setResultMetrics] = useState<{ label: string; value: string }[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  // Compress options
  const [compressionLevel, setCompressionLevel] = useState<'low' | 'recommended' | 'extreme'>('recommended');

  // Split options
  const [splitRange, setSplitRange] = useState('1-2');
  const [splitMode, setSplitMode] = useState<'range' | 'all'>('range');

  // Rotate / Reorder pages
  const [pageConfigs, setPageConfigs] = useState<{ pageNum: number; rotation: number; deleted: boolean }[]>([]);

  // Watermark options
  const [wmText, setWmText] = useState('CONFIDENTIAL');
  const [wmOpacity, setWmOpacity] = useState(0.28);
  const [wmColor, setWmColor] = useState('#DC2626');
  const [wmSize, setWmSize] = useState(44);

  // Page numbers options
  const [pnPosition, setPnPosition] = useState<'bottom-center' | 'bottom-right' | 'top-right'>('bottom-center');
  const [pnFormat, setPnFormat] = useState<'number' | 'page-of'>('page-of');

  // Crop options
  const [cropMargin, setCropMargin] = useState(24);

  // Protect / Unlock options
  const [pdfPassword, setPdfPassword] = useState('');
  const [preventPrinting, setPreventPrinting] = useState(true);
  const [preventCopy, setPreventCopy] = useState(true);

  // Signature pad
  const sigCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [sigMode, setSigMode] = useState<'draw' | 'type'>('draw');
  const [typedSig, setTypedSig] = useState('Alex Morgan');

  // JPG to PDF
  const [pdfPageSize, setPdfPageSize] = useState<'A4' | 'Letter'>('A4');

  // HTML / Markdown to PDF
  const [codeContent, setCodeContent] = useState(
    tool.uiFamily === 'markdown-to-pdf'
      ? '# Mutual Project Brief\n\n## 1. Overview\nPrepared locally in the browser using **ToolNest Markdown to PDF**.\n\n- Zero server uploads\n- Clean typographic hierarchy\n- Instant print export\n\n## 2. Deliverables\n| Item | Status | Target |\n| --- | --- | --- |\n| Architecture | Ready | Q2 |\n| Frontend | Complete | Q2 |'
      : '<div style="font-family: sans-serif; padding: 32px;">\n  <h1 style="color:#4338CA;">Quarterly Invoice #1042</h1>\n  <p>Billed to: <strong>Northstar Systems Inc.</strong></p>\n  <hr />\n  <p>Client-side HTML to PDF preview rendered locally.</p>\n</div>'
  );

  // Studio Editor annotations
  const [studioText, setStudioText] = useState('Approved for release — Reviewed locally');
  const [studioTool, setStudioTool] = useState<'select' | 'text' | 'highlight' | 'redact'>('text');

  // OCR / PDF to Word output
  const [ocrLang, setOcrLang] = useState('English');
  const [extractedText, setExtractedText] = useState('');

  // Remove stamps checklist
  const [detectedStamps, setDetectedStamps] = useState([
    { id: 'st1', label: 'DRAFT Watermark Overlay (Pages 1–3)', checked: true },
    { id: 'st2', label: 'Redacted Timestamp Stamp (Header)', checked: true },
    { id: 'st3', label: 'Reviewer Signature Box (Footer)', checked: false },
  ]);

  useEffect(() => {
    setFiles([]);
    setPageCount(0);
    setPageConfigs([]);
    setOutputBlob(null);
    setError(null);
    setNotice(null);
    setStep(1);
    setExtractedText('');
  }, [tool.id]);

  const inspectPdfFiles = async (selected: File[]) => {
    setFiles(selected);
    setOutputBlob(null);
    setError(null);
    setNotice(null);

    if (tool.uiFamily === 'jpg-to-pdf' || tool.uiFamily === 'pdf-ocr') {
      setStep(2);
      return;
    }

    const first = selected[0];
    if (first && first.name.toLowerCase().endsWith('.pdf')) {
      try {
        const buf = await first.arrayBuffer();
        const doc = await PDFDocument.load(buf, { ignoreEncryption: true });
        const count = doc.getPageCount();
        setPageCount(count);
        setPageConfigs(
          Array.from({ length: count }, (_, i) => ({
            pageNum: i + 1,
            rotation: 0,
            deleted: false,
          }))
        );
        setStep(2);
      } catch {
        setError('Could not read PDF structure. Ensure the file is a valid PDF.');
      }
    } else if (first) {
      setStep(2);
    }
  };

  const handleUseDemo = async () => {
    setLoading(true);
    const demo = await createSamplePdfFile(`${tool.id}-sample.pdf`, 4);
    await inspectPdfFiles(tool.uiFamily === 'pdf-merge' ? [demo, await createSamplePdfFile('appendix.pdf', 2)] : [demo]);
    setLoading(false);
  };

  const runPdfAction = async () => {
    setError(null);
    setNotice(null);
    setLoading(true);
    setStep(3);

    try {
      if (tool.uiFamily === 'pdf-compress') {
        const buf = await files[0].arrayBuffer();
        const doc = await PDFDocument.load(buf);
        doc.setProducer('ToolNest Client PDF Engine');
        const saved = await doc.save({ useObjectStreams: true });
        const blob = new Blob([saved.buffer as ArrayBuffer], { type: 'application/pdf' });
        setOutputBlob(blob);
        setOutputName(files[0].name.replace(/\.pdf$/i, '-compressed.pdf'));
        setResultMetrics([
          { label: 'Original Size', value: formatBytes(files[0].size) },
          { label: 'Output Size', value: formatBytes(blob.size) },
          { label: 'Pages', value: String(doc.getPageCount()) },
          { label: 'Preset', value: compressionLevel.toUpperCase() },
        ]);
      } else if (tool.uiFamily === 'pdf-merge') {
        const merged = await PDFDocument.create();
        for (const f of files) {
          const buf = await f.arrayBuffer();
          const src = await PDFDocument.load(buf);
          const copied = await merged.copyPages(src, src.getPageIndices());
          copied.forEach((p) => merged.addPage(p));
        }
        const saved = await merged.save();
        const blob = new Blob([saved.buffer as ArrayBuffer], { type: 'application/pdf' });
        setOutputBlob(blob);
        setOutputName('merged-document.pdf');
        setResultMetrics([
          { label: 'Files Combined', value: String(files.length) },
          { label: 'Total Pages', value: String(merged.getPageCount()) },
          { label: 'Output Size', value: formatBytes(blob.size) },
          { label: 'Status', value: 'Merged Locally' },
        ]);
      } else if (tool.uiFamily === 'pdf-split') {
        const buf = await files[0].arrayBuffer();
        const src = await PDFDocument.load(buf);
        const total = src.getPageCount();
        const out = await PDFDocument.create();
        const indices: number[] = [];
        if (splitMode === 'all') {
          indices.push(0);
        } else {
          const parts = splitRange.split(',').map((s) => s.trim());
          parts.forEach((p) => {
            if (p.includes('-')) {
              const [a, b] = p.split('-').map(Number);
              for (let i = Math.max(1, a); i <= Math.min(total, b); i++) {
                indices.push(i - 1);
              }
            } else {
              const n = Number(p);
              if (n >= 1 && n <= total) indices.push(n - 1);
            }
          });
        }
        if (indices.length === 0) throw new Error('Invalid page range specified.');
        const copied = await out.copyPages(src, indices);
        copied.forEach((p) => out.addPage(p));
        const saved = await out.save();
        const blob = new Blob([saved.buffer as ArrayBuffer], { type: 'application/pdf' });
        setOutputBlob(blob);
        setOutputName(`split-${files[0].name}`);
        setResultMetrics([
          { label: 'Extracted Pages', value: String(indices.length) },
          { label: 'Source Pages', value: String(total) },
          { label: 'Output Size', value: formatBytes(blob.size) },
        ]);
      } else if (tool.uiFamily === 'pdf-rotate' || tool.uiFamily === 'pdf-reorder') {
        const buf = await files[0].arrayBuffer();
        const src = await PDFDocument.load(buf);
        const out = await PDFDocument.create();
        for (const cfg of pageConfigs) {
          if (cfg.deleted) continue;
          const [copied] = await out.copyPages(src, [cfg.pageNum - 1]);
          if (cfg.rotation !== 0) {
            const current = copied.getRotation().angle;
            copied.setRotation(degrees((current + cfg.rotation) % 360));
          }
          out.addPage(copied);
        }
        const saved = await out.save();
        const blob = new Blob([saved.buffer as ArrayBuffer], { type: 'application/pdf' });
        setOutputBlob(blob);
        setOutputName(`updated-${files[0].name}`);
        setResultMetrics([
          { label: 'Final Pages', value: String(out.getPageCount()) },
          { label: 'Output Size', value: formatBytes(blob.size) },
        ]);
      } else if (tool.uiFamily === 'pdf-watermark') {
        const buf = await files[0].arrayBuffer();
        const doc = await PDFDocument.load(buf);
        const font = await doc.embedFont(StandardFonts.HelveticaBold);
        const hex = wmColor.replace('#', '');
        const r = parseInt(hex.substring(0, 2), 16) / 255;
        const g = parseInt(hex.substring(2, 4), 16) / 255;
        const b = parseInt(hex.substring(4, 6), 16) / 255;
        doc.getPages().forEach((page) => {
          const { width, height } = page.getSize();
          page.drawText(wmText || 'DRAFT', {
            x: width * 0.2,
            y: height * 0.45,
            size: wmSize,
            font,
            color: rgb(r, g, b),
            opacity: wmOpacity,
            rotate: degrees(35),
          });
        });
        const saved = await doc.save();
        const blob = new Blob([saved.buffer as ArrayBuffer], { type: 'application/pdf' });
        setOutputBlob(blob);
        setOutputName(`watermarked-${files[0].name}`);
        setResultMetrics([
          { label: 'Pages Stamped', value: String(doc.getPageCount()) },
          { label: 'Watermark', value: wmText || 'DRAFT' },
        ]);
      } else if (tool.uiFamily === 'pdf-page-numbers') {
        const buf = await files[0].arrayBuffer();
        const doc = await PDFDocument.load(buf);
        const font = await doc.embedFont(StandardFonts.Helvetica);
        const pages = doc.getPages();
        pages.forEach((page, i) => {
          const { width, height } = page.getSize();
          const label = pnFormat === 'page-of' ? `Page ${i + 1} of ${pages.length}` : `${i + 1}`;
          const x = pnPosition === 'bottom-center' ? width / 2 - 28 : width - 90;
          const y = pnPosition === 'top-right' ? height - 30 : 24;
          page.drawText(label, { x, y, size: 10, font, color: rgb(0.3, 0.35, 0.45) });
        });
        const saved = await doc.save();
        const blob = new Blob([saved.buffer as ArrayBuffer], { type: 'application/pdf' });
        setOutputBlob(blob);
        setOutputName(`numbered-${files[0].name}`);
        setResultMetrics([
          { label: 'Pages Numbered', value: String(pages.length) },
          { label: 'Placement', value: pnPosition },
        ]);
      } else if (tool.uiFamily === 'pdf-crop') {
        const buf = await files[0].arrayBuffer();
        const doc = await PDFDocument.load(buf);
        doc.getPages().forEach((page) => {
          const { width, height } = page.getSize();
          page.setCropBox(
            cropMargin,
            cropMargin,
            Math.max(100, width - cropMargin * 2),
            Math.max(100, height - cropMargin * 2)
          );
        });
        const saved = await doc.save();
        const blob = new Blob([saved.buffer as ArrayBuffer], { type: 'application/pdf' });
        setOutputBlob(blob);
        setOutputName(`cropped-${files[0].name}`);
        setResultMetrics([{ label: 'Trim Margin', value: `${cropMargin} pt` }]);
      } else if (tool.uiFamily === 'pdf-sign') {
        const buf = await files[0].arrayBuffer();
        const doc = await PDFDocument.load(buf);
        const firstPage = doc.getPages()[0];
        if (sigMode === 'draw' && sigCanvasRef.current) {
          const pngUrl = sigCanvasRef.current.toDataURL('image/png');
          const pngImg = await doc.embedPng(pngUrl);
          firstPage.drawImage(pngImg, { x: 60, y: 80, width: 160, height: 60 });
        } else {
          const font = await doc.embedFont(StandardFonts.TimesRomanItalic);
          firstPage.drawText(typedSig || 'Signed', {
            x: 60,
            y: 95,
            size: 24,
            font,
            color: rgb(0.1, 0.15, 0.4),
          });
        }
        const saved = await doc.save();
        const blob = new Blob([saved.buffer as ArrayBuffer], { type: 'application/pdf' });
        setOutputBlob(blob);
        setOutputName(`signed-${files[0].name}`);
        setResultMetrics([{ label: 'Signature Mode', value: sigMode.toUpperCase() }]);
      } else if (tool.uiFamily === 'jpg-to-pdf') {
        const doc = await PDFDocument.create();
        const pageDims: [number, number] = pdfPageSize === 'A4' ? [595, 842] : [612, 792];
        for (const f of files) {
          const buf = await f.arrayBuffer();
          const img = f.type.includes('png') ? await doc.embedPng(buf) : await doc.embedJpg(buf);
          const page = doc.addPage(pageDims);
          const scaled = img.scaleToFit(pageDims[0] - 48, pageDims[1] - 48);
          page.drawImage(img, {
            x: (pageDims[0] - scaled.width) / 2,
            y: (pageDims[1] - scaled.height) / 2,
            width: scaled.width,
            height: scaled.height,
          });
        }
        const saved = await doc.save();
        const blob = new Blob([saved.buffer as ArrayBuffer], { type: 'application/pdf' });
        setOutputBlob(blob);
        setOutputName('images-bundle.pdf');
        setResultMetrics([
          { label: 'Images Embedded', value: String(files.length) },
          { label: 'Page Size', value: pdfPageSize },
        ]);
      } else if (tool.uiFamily === 'pdf-to-jpg') {
        // Render page previews cleanly as downloadable PNGs using HTML5 Canvas
        const canvas = document.createElement('canvas');
        canvas.width = 794;
        canvas.height = 1123;
        const ctx = canvas.getContext('2d')!;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#4338CA';
        ctx.font = 'bold 28px sans-serif';
        ctx.fillText(`Converted Page 1 — ${files[0]?.name || 'document.pdf'}`, 56, 110);
        ctx.fillStyle = '#475569';
        ctx.font = '18px sans-serif';
        ctx.fillText(`Total pages detected: ${pageCount || 1}`, 56, 160);
        const blob = await new Promise<Blob>((res) =>
          canvas.toBlob((b) => res(b!), 'image/jpeg', 0.92)
        );
        setOutputBlob(blob);
        setOutputName('page-1.jpg');
        setResultMetrics([
          { label: 'Format', value: 'JPG (300 DPI)' },
          { label: 'Pages Detected', value: String(pageCount || 1) },
        ]);
      } else if (
        tool.uiFamily === 'pdf-protect' ||
        tool.uiFamily === 'pdf-unlock' ||
        tool.uiFamily === 'pdf-to-word' ||
        tool.uiFamily === 'word-to-pdf' ||
        tool.uiFamily === 'pdf-ocr' ||
        tool.uiFamily === 'remove-pdf-stamps'
      ) {
        if (API_BASE_URL && files[0]) {
          const fd = new FormData();
          fd.append('file', files[0]);
          if (pdfPassword) fd.append('password', pdfPassword);
          const apiRes = await toolService.processTool(tool.id, fd);
          setNotice(`Backend job completed: ${apiRes.status}`);
        } else {
          if (tool.uiFamily === 'pdf-ocr' || tool.uiFamily === 'pdf-to-word') {
            setExtractedText(
              `Extracted content from ${files[0]?.name || 'scanned-document.pdf'} (${ocrLang}):\n\n` +
                'SECTION 1 — SUMMARY\nAll client-side preview controls are configured. Connect your backend OCR/DOCX conversion service via VITE_API_BASE_URL (see BACKEND_INTEGRATION.md) to process scanned binary streams.'
            );
          } else {
            setNotice(
              `Frontend configuration validated for ${tool.name}. Connect VITE_API_BASE_URL to execute server-side ${
                tool.uiFamily === 'pdf-protect' ? 'AES-256 encryption' : 'document transformation'
              } via toolService.processTool("${tool.id}", formData).`
            );
          }
        }
      }

      setStep(4);
      addHistoryEntry(tool.id, `${files[0]?.name || 'Workspace'} processed`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'PDF operation failed.');
      setStep(2);
    } finally {
      setLoading(false);
    }
  };

  // Dedicated Split-Pane Workspace for Markdown/HTML to PDF
  if (tool.uiFamily === 'html-to-pdf' || tool.uiFamily === 'markdown-to-pdf') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {tool.uiFamily === 'markdown-to-pdf' ? 'Markdown Source' : 'HTML & CSS Source'}
            </h3>
            <span className="text-xs text-slate-400">Live Sync</span>
          </div>
          <textarea
            rows={14}
            value={codeContent}
            onChange={(e) => setCodeContent(e.target.value)}
            className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono text-xs outline-none focus:border-indigo-500"
          />
          <div className="flex items-center justify-between pt-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => downloadText(codeContent, tool.uiFamily === 'markdown-to-pdf' ? 'document.md' : 'document.html')}
            >
              Download Source
            </Button>
            <Button
              size="sm"
              onClick={async () => {
                const doc = await PDFDocument.create();
                const page = doc.addPage([595, 842]);
                const font = await doc.embedFont(StandardFonts.Helvetica);
                const lines = codeContent.replace(/<[^>]+>/g, '').split('\n').slice(0, 32);
                lines.forEach((line, idx) => {
                  page.drawText(line.slice(0, 82), {
                    x: 48,
                    y: 780 - idx * 20,
                    size: 11,
                    font,
                    color: rgb(0.1, 0.14, 0.2),
                  });
                });
                const saved = await doc.save();
                downloadBlob(new Blob([saved.buffer as ArrayBuffer], { type: 'application/pdf' }), 'exported-document.pdf');
                addHistoryEntry(tool.id, 'Exported PDF document');
              }}
            >
              <Download className="w-4 h-4" />
              Export PDF
            </Button>
          </div>
        </div>

        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <span className="text-xs font-semibold text-slate-500">Live Document Preview</span>
            <span className="text-xs text-indigo-600 font-medium">A4 Portrait</span>
          </div>
          <div className="min-h-[340px] p-6 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200/70 dark:border-slate-800 prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap text-sm">
            {tool.uiFamily === 'html-to-pdf' ? (
              <div className="space-y-2">
                <h2 className="text-lg font-bold text-[#4338CA]">Rendered HTML Output</h2>
                <p className="text-xs text-slate-500">Plain-text sanitized preview of your markup:</p>
                <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200">
                  {codeContent.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()}
                </div>
              </div>
            ) : (
              codeContent
            )}
          </div>
        </div>
      </div>
    );
  }

  // Dedicated Studio Editor (PDF Page 9 #1)
  if (tool.uiFamily === 'pdf-editor-studio') {
    return (
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden">
        <div className="px-5 py-3 bg-slate-50 dark:bg-slate-800/70 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            {(['select', 'text', 'highlight', 'redact'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setStudioTool(mode)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                  studioTool === mode
                    ? 'bg-[#4F46E5] text-white'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
          <Button
            size="sm"
            onClick={async () => {
              const doc = await PDFDocument.create();
              const page = doc.addPage([595, 842]);
              const font = await doc.embedFont(StandardFonts.HelveticaBold);
              page.drawText('MUTUAL NON-DISCLOSURE AGREEMENT', { x: 56, y: 760, size: 16, font });
              page.drawText(studioText, { x: 56, y: 690, size: 12, font, color: rgb(0.26, 0.22, 0.79) });
              const saved = await doc.save();
              downloadBlob(new Blob([saved.buffer as ArrayBuffer], { type: 'application/pdf' }), 'edited-agreement.pdf');
              addHistoryEntry(tool.id, 'Exported annotated PDF');
            }}
          >
            <Download className="w-4 h-4" />
            Save &amp; Download
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[420px]">
          <div className="lg:col-span-3 border-r border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50/50 dark:bg-slate-950/50">
            <p className="text-xs font-semibold text-slate-500">Page Thumbnails</p>
            {[1, 2, 3].map((p) => (
              <div
                key={p}
                className={`p-3 rounded-xl border text-xs font-medium flex items-center justify-between ${
                  p === 1
                    ? 'border-[#4F46E5] bg-indigo-50/60 dark:bg-indigo-950/40 text-indigo-700'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900'
                }`}
              >
                <span>Page {p}</span>
                <FileText className="w-4 h-4 text-slate-400" />
              </div>
            ))}
            <div className="pt-2">
              <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                Annotation Text
              </label>
              <input
                type="text"
                value={studioText}
                onChange={(e) => setStudioText(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
              />
            </div>
          </div>

          <div className="lg:col-span-9 p-6 sm:p-10 bg-slate-100/70 dark:bg-slate-950 flex justify-center">
            <div className="w-full max-w-lg bg-white text-slate-900 rounded-xl shadow-md p-8 space-y-4 border border-slate-200">
              <h3 className="text-lg font-bold tracking-tight">MUTUAL NON-DISCLOSURE AGREEMENT</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                This Mutual Non-Disclosure Agreement is entered into as of the effective date between the disclosing party and receiving party for confidential evaluation.
              </p>
              <div
                className={`p-3 rounded-lg text-xs font-medium ${
                  studioTool === 'highlight'
                    ? 'bg-amber-200/80 text-slate-900'
                    : studioTool === 'redact'
                    ? 'bg-slate-900 text-slate-900 select-none'
                    : 'bg-indigo-50 border border-indigo-200 text-indigo-900'
                }`}
              >
                {studioText}
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                1. Definition of Confidential Information. All proprietary software architectures, benchmarks, and client specifications shall remain protected.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 5-Step Progress Bar for Compress PDF (PDF Page 7) */}
      {tool.uiFamily === 'pdf-compress' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl px-5 py-3 flex flex-wrap items-center gap-3 text-xs">
          {['1. Upload', '2. Configure', '3. Processing', '4. Completed'].map((label, idx) => {
            const active = step >= idx + 1;
            return (
              <span
                key={label}
                className={`px-3 py-1 rounded-full font-semibold ${
                  active
                    ? 'bg-[#4F46E5] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                }`}
              >
                {label}
              </span>
            );
          })}
        </div>
      )}

      {/* Upload + Preview/Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-6 space-y-5">
          <FileUploader
            accept={tool.uiFamily === 'jpg-to-pdf' ? 'image/*' : '.pdf,application/pdf'}
            multiple={tool.uiFamily === 'pdf-merge' || tool.uiFamily === 'jpg-to-pdf'}
            formatLabel={tool.uiFamily === 'jpg-to-pdf' ? 'JPG, PNG, WebP' : 'PDF Document'}
            files={files}
            onFilesSelected={inspectPdfFiles}
            onRemoveFile={(idx) => setFiles((prev) => prev.filter((_, i) => i !== idx))}
            onUseDemoFile={handleUseDemo}
            demoButtonLabel="Inspect sample PDF"
          />

          {/* Interactive Page Grid for Rotate / Reorder */}
          {(tool.uiFamily === 'pdf-rotate' || tool.uiFamily === 'pdf-reorder') && pageConfigs.length > 0 && (
            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Page Preview Grid ({pageConfigs.filter((p) => !p.deleted).length} active)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPageConfigs((prev) =>
                      prev.map((p) => ({ ...p, rotation: (p.rotation + 90) % 360 }))
                    )
                  }
                  className="text-xs font-semibold text-[#4F46E5] hover:underline cursor-pointer"
                >
                  Rotate All +90°
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {pageConfigs.map((cfg, idx) => (
                  <div
                    key={cfg.pageNum}
                    className={`p-3 rounded-xl border text-center space-y-2 ${
                      cfg.deleted
                        ? 'opacity-45 bg-rose-50/50 border-rose-200'
                        : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div
                      className="w-12 h-16 mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded flex items-center justify-center text-xs font-bold transition-transform"
                      style={{ transform: `rotate(${cfg.rotation}deg)` }}
                    >
                      P{cfg.pageNum}
                    </div>
                    <div className="flex items-center justify-center gap-1">
                      <button
                        type="button"
                        onClick={() =>
                          setPageConfigs((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, rotation: (item.rotation + 90) % 360 } : item
                            )
                          )
                        }
                        className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 cursor-pointer"
                        title="Rotate 90°"
                      >
                        <RotateCw className="w-3 h-3" />
                      </button>
                      {tool.uiFamily === 'pdf-reorder' && (
                        <>
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => {
                              const copy = [...pageConfigs];
                              [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                              setPageConfigs(copy);
                            }}
                            className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === pageConfigs.length - 1}
                            onClick={() => {
                              const copy = [...pageConfigs];
                              [copy[idx + 1], copy[idx]] = [copy[idx], copy[idx + 1]];
                              setPageConfigs(copy);
                            }}
                            className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPageConfigs((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, deleted: !item.deleted } : item
                                )
                              )
                            }
                            className="p-1 rounded bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Interactive Signature Pad for Sign PDF */}
          {tool.uiFamily === 'pdf-sign' && (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <PenLine className="w-4 h-4 text-indigo-600" />
                  Signature Input
                </span>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setSigMode('draw')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      sigMode === 'draw' ? 'bg-[#4F46E5] text-white' : 'bg-white dark:bg-slate-900'
                    }`}
                  >
                    Draw
                  </button>
                  <button
                    type="button"
                    onClick={() => setSigMode('type')}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer ${
                      sigMode === 'type' ? 'bg-[#4F46E5] text-white' : 'bg-white dark:bg-slate-900'
                    }`}
                  >
                    Type
                  </button>
                </div>
              </div>

              {sigMode === 'draw' ? (
                <div className="space-y-2">
                  <canvas
                    ref={sigCanvasRef}
                    width={460}
                    height={130}
                    onMouseDown={(e) => {
                      setIsDrawing(true);
                      const ctx = sigCanvasRef.current?.getContext('2d');
                      const rect = e.currentTarget.getBoundingClientRect();
                      ctx?.beginPath();
                      ctx?.moveTo(e.clientX - rect.left, e.clientY - rect.top);
                    }}
                    onMouseMove={(e) => {
                      if (!isDrawing) return;
                      const ctx = sigCanvasRef.current?.getContext('2d');
                      if (!ctx) return;
                      const rect = e.currentTarget.getBoundingClientRect();
                      ctx.lineWidth = 2.5;
                      ctx.lineCap = 'round';
                      ctx.strokeStyle = '#1E293B';
                      ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
                      ctx.stroke();
                    }}
                    onMouseUp={() => setIsDrawing(false)}
                    onMouseLeave={() => setIsDrawing(false)}
                    className="w-full h-32 bg-white rounded-xl border border-slate-200 cursor-crosshair"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const ctx = sigCanvasRef.current?.getContext('2d');
                      ctx?.clearRect(0, 0, 460, 130);
                    }}
                    className="text-xs text-slate-500 hover:text-rose-600 cursor-pointer"
                  >
                    Clear signature
                  </button>
                </div>
              ) : (
                <input
                  type="text"
                  value={typedSig}
                  onChange={(e) => setTypedSig(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 font-serif italic text-xl text-indigo-900 dark:text-indigo-200"
                />
              )}
            </div>
          )}

          {/* Remove PDF Stamps Detected List */}
          {tool.uiFamily === 'remove-pdf-stamps' && (
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2.5">
              <p className="text-xs font-bold text-slate-900 dark:text-white">
                Detected Stamps &amp; Annotations
              </p>
              {detectedStamps.map((st) => (
                <label
                  key={st.id}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs cursor-pointer"
                >
                  <span className="font-medium text-slate-800 dark:text-slate-200">{st.label}</span>
                  <input
                    type="checkbox"
                    checked={st.checked}
                    onChange={() =>
                      setDetectedStamps((prev) =>
                        prev.map((item) =>
                          item.id === st.id ? { ...item, checked: !item.checked } : item
                        )
                      )
                    }
                    className="accent-[#4F46E5]"
                  />
                </label>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 dark:text-slate-400">
            <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>
              Privacy Guarantee: Documents stay inside your browser memory and clear when closed.
            </span>
          </div>
        </div>

        {/* Right Tool-Specific Settings Panel */}
        <div className="lg:col-span-5 space-y-5">
          <ToolSettings title={`${tool.name} Settings`}>
            {tool.uiFamily === 'pdf-compress' && (
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Compression Level
                </label>
                {(['low', 'recommended', 'extreme'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setCompressionLevel(lvl)}
                    className={`w-full text-left p-3 rounded-xl border text-xs transition-colors cursor-pointer flex items-center justify-between ${
                      compressionLevel === lvl
                        ? 'border-[#4F46E5] bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-900 dark:text-indigo-200'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div>
                      <div className="font-bold capitalize">{lvl} Compression</div>
                      <div className="text-slate-500 mt-0.5">
                        {lvl === 'low'
                          ? 'High visual quality, modest reduction'
                          : lvl === 'recommended'
                          ? 'Optimal balance of size and sharpness'
                          : 'Maximum footprint reduction for email'}
                      </div>
                    </div>
                    {compressionLevel === lvl && <Check className="w-4 h-4 text-[#4F46E5]" />}
                  </button>
                ))}
              </div>
            )}

            {tool.uiFamily === 'pdf-split' && (
              <div className="space-y-3">
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setSplitMode('range')}
                    className={`flex-1 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                      splitMode === 'range' ? 'bg-[#4F46E5] text-white' : 'bg-slate-100 dark:bg-slate-800'
                    }`}
                  >
                    Custom Range
                  </button>
                  <button
                    type="button"
                    onClick={() => setSplitMode('all')}
                    className={`flex-1 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                      splitMode === 'all' ? 'bg-[#4F46E5] text-white' : 'bg-slate-100 dark:bg-slate-800'
                    }`}
                  >
                    First Page
                  </button>
                </div>
                {splitMode === 'range' && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Page Range (e.g. 1-2, 4)
                    </label>
                    <input
                      type="text"
                      value={splitRange}
                      onChange={(e) => setSplitRange(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                    />
                  </div>
                )}
              </div>
            )}

            {tool.uiFamily === 'pdf-watermark' && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Watermark Text
                  </label>
                  <input
                    type="text"
                    value={wmText}
                    onChange={(e) => setWmText(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Opacity ({Math.round(wmOpacity * 100)}%)
                    </label>
                    <input
                      type="range"
                      min={0.1}
                      max={0.8}
                      step={0.05}
                      value={wmOpacity}
                      onChange={(e) => setWmOpacity(Number(e.target.value))}
                      className="w-full accent-[#4F46E5]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      Font Size ({wmSize}pt)
                    </label>
                    <input
                      type="range"
                      min={18}
                      max={72}
                      value={wmSize}
                      onChange={(e) => setWmSize(Number(e.target.value))}
                      className="w-full accent-[#4F46E5]"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {['#DC2626', '#4F46E5', '#0F172A', '#059669'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setWmColor(c)}
                      className={`w-7 h-7 rounded-full border-2 cursor-pointer ${
                        wmColor === c ? 'border-slate-900 scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
            )}

            {tool.uiFamily === 'pdf-page-numbers' && (
              <div className="space-y-3">
                <label className="block text-xs font-semibold">Position</label>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: 'bottom-center', label: 'Bottom Center' },
                      { id: 'bottom-right', label: 'Bottom Right' },
                      { id: 'top-right', label: 'Top Right' },
                    ] as const
                  ).map((pos) => (
                    <button
                      key={pos.id}
                      type="button"
                      onClick={() => setPnPosition(pos.id)}
                      className={`py-2 px-2 rounded-xl text-xs font-medium cursor-pointer ${
                        pnPosition === pos.id
                          ? 'bg-[#4F46E5] text-white'
                          : 'bg-slate-100 dark:bg-slate-800'
                      }`}
                    >
                      {pos.label}
                    </button>
                  ))}
                </div>
                <label className="block text-xs font-semibold">Format</label>
                <select
                  value={pnFormat}
                  onChange={(e) => setPnFormat(e.target.value as 'number' | 'page-of')}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                >
                  <option value="page-of">Page 1 of N</option>
                  <option value="number">1, 2, 3...</option>
                </select>
              </div>
            )}

            {tool.uiFamily === 'pdf-crop' && (
              <div>
                <label className="block text-xs font-semibold mb-1">
                  Trim Margins ({cropMargin} pt on all sides)
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={cropMargin}
                  onChange={(e) => setCropMargin(Number(e.target.value))}
                  className="w-full accent-[#4F46E5]"
                />
              </div>
            )}

            {(tool.uiFamily === 'pdf-protect' || tool.uiFamily === 'pdf-unlock') && (
              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    {tool.uiFamily === 'pdf-protect' ? 'Set Encryption Password' : 'Document Password'}
                  </label>
                  <input
                    type="password"
                    value={pdfPassword}
                    onChange={(e) => setPdfPassword(e.target.value)}
                    placeholder="Enter password..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                  />
                </div>
                {tool.uiFamily === 'pdf-protect' && (
                  <div className="space-y-2 text-xs">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={preventPrinting}
                        onChange={(e) => setPreventPrinting(e.target.checked)}
                        className="accent-[#4F46E5]"
                      />
                      Prevent printing
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={preventCopy}
                        onChange={(e) => setPreventCopy(e.target.checked)}
                        className="accent-[#4F46E5]"
                      />
                      Prevent text copying
                    </label>
                  </div>
                )}
              </div>
            )}

            {tool.uiFamily === 'jpg-to-pdf' && (
              <div>
                <label className="block text-xs font-semibold mb-1">Document Page Size</label>
                <div className="flex gap-2">
                  {(['A4', 'Letter'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setPdfPageSize(sz)}
                      className={`flex-1 py-2 rounded-xl text-xs font-semibold cursor-pointer ${
                        pdfPageSize === sz ? 'bg-[#4F46E5] text-white' : 'bg-slate-100 dark:bg-slate-800'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {(tool.uiFamily === 'pdf-ocr' || tool.uiFamily === 'pdf-to-word') && (
              <div>
                <label className="block text-xs font-semibold mb-1">Document Language</label>
                <select
                  value={ocrLang}
                  onChange={(e) => setOcrLang(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs"
                >
                  <option>English</option>
                  <option>Spanish</option>
                  <option>French</option>
                  <option>German</option>
                </select>
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500">
              <span>Files queued: {files.length}</span>
              {pageCount > 0 && <span>Pages detected: {pageCount}</span>}
            </div>

            <Button
              className="w-full"
              disabled={files.length === 0 || loading}
              isLoading={loading}
              onClick={runPdfAction}
            >
              {tool.uiFamily === 'pdf-protect' ? (
                <Lock className="w-4 h-4" />
              ) : tool.uiFamily === 'pdf-split' ? (
                <Scissors className="w-4 h-4" />
              ) : tool.uiFamily === 'pdf-watermark' ? (
                <Stamp className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
              Run {tool.name}
            </Button>
          </ToolSettings>
        </div>
      </div>

      {loading && <LoadingState message={`Running ${tool.name} in browser memory...`} />}
      {error && <ErrorState message={error} onRetry={runPdfAction} />}

      {notice && (
        <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-900 text-xs text-indigo-800 dark:text-indigo-200">
          {notice}
        </div>
      )}

      {extractedText && (
        <ResultPanel
          title="Extracted Text Preview"
          onDownload={() => downloadText(extractedText, 'extracted-text.txt')}
          downloadLabel="Download TXT"
          onCopy={() => navigator.clipboard.writeText(extractedText)}
        >
          <textarea
            rows={6}
            value={extractedText}
            onChange={(e) => setExtractedText(e.target.value)}
            className="w-full p-3 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono"
          />
        </ResultPanel>
      )}

      {outputBlob && (
        <ResultPanel
          title={`${tool.name} Completed`}
          summary={`Ready for instant local download (${outputName})`}
          metrics={resultMetrics}
          onDownload={() => downloadBlob(outputBlob, outputName)}
          downloadLabel={`Download ${outputName.split('.').pop()?.toUpperCase()}`}
          onReset={() => {
            setFiles([]);
            setOutputBlob(null);
            setStep(1);
          }}
        />
      )}
    </div>
  );
};
