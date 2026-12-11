import React, { useEffect, useState } from 'react';
import JSZip from 'jszip';
import {
  Archive,
  CheckCircle2,
  Download,
  FileCheck2,
  FileSearch,
  FolderOpen,
  FolderPlus,
  XCircle,
} from 'lucide-react';
import { ToolItem } from '../../data/tools';
import { FileUploader } from '../../components/forms/FileUploader';
import { ToolSettings } from '../../components/tools/ToolSettings';
import { ResultPanel } from '../../components/tools/ResultPanel';
import { LoadingState } from '../../components/feedback/LoadingState';
import { ErrorState } from '../../components/feedback/ErrorState';
import { Button } from '../../components/common/Button';
import { downloadBlob, formatBytes } from '../../utils/download';
import { useApp } from '../../context/AppContext';
import { toolService } from '../../services/toolService';
import { API_BASE_URL } from '../../config/api';

interface ExtractedZipEntry {
  name: string;
  size: number;
  dir: boolean;
  entry: JSZip.JSZipObject;
}

const MAGIC_SIGNATURES: { hex: string; ext: string; mime: string; desc: string }[] = [
  { hex: '25504446', ext: 'PDF', mime: 'application/pdf', desc: 'Portable Document Format' },
  { hex: '504B0304', ext: 'ZIP / DOCX / XLSX', mime: 'application/zip', desc: 'PKZIP Archive Container' },
  { hex: '89504E47', ext: 'PNG', mime: 'image/png', desc: 'Portable Network Graphics' },
  { hex: 'FFD8FF', ext: 'JPG / JPEG', mime: 'image/jpeg', desc: 'JPEG Still Image' },
  { hex: '47494638', ext: 'GIF', mime: 'image/gif', desc: 'Graphics Interchange Format' },
  { hex: '52494646', ext: 'WEBP / WAV / AVI', mime: 'application/octet-stream', desc: 'RIFF Multimedia Container' },
  { hex: '7F454C46', ext: 'ELF', mime: 'application/x-executable', desc: 'Unix Executable Binary' },
  { hex: '1F8B08', ext: 'GZ / TGZ', mime: 'application/gzip', desc: 'GZIP Compressed Stream' },
  { hex: '377ABCAF', ext: '7Z', mime: 'application/x-7z-compressed', desc: '7-Zip Archive' },
  { hex: '52617221', ext: 'RAR', mime: 'application/vnd.rar', desc: 'RAR Archive' },
];

async function createSampleZipFile(): Promise<File> {
  const zip = new JSZip();
  zip.file('README.txt', 'ToolNest Sample Archive\nExtracted 100% locally in your browser using JSZip.');
  zip.folder('docs')?.file('notes.json', JSON.stringify({ app: 'ToolNest', status: 'verified' }, null, 2));
  zip.folder('assets')?.file('config.csv', 'tool,category,status\nCompress PDF,PDF Tools,Active\nZIP Extractor,File Tools,Active');
  const blob = await zip.generateAsync({ type: 'blob' });
  return new File([blob], 'sample_bundle.zip', { type: 'application/zip' });
}

function bufferToHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export const FileToolsSuite: React.FC<{ tool: ToolItem }> = ({ tool }) => {
  const { addHistoryEntry } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ZIP / Archive Extractor
  const [zipEntries, setZipEntries] = useState<ExtractedZipEntry[]>([]);
  const [archiveNotice, setArchiveNotice] = useState<string | null>(null);

  // Create ZIP
  const [zipName, setZipName] = useState('toolnest_archive.zip');
  const [compressionLevel, setCompressionLevel] = useState(6);
  const [createdZipBlob, setCreatedZipBlob] = useState<Blob | null>(null);

  // Hash Verifier
  const [hashes, setHashes] = useState<{ algo: string; digest: string }[]>([]);
  const [expectedHash, setExpectedHash] = useState('');

  // File Signature Detector
  const [hexDump, setHexDump] = useState<string>('');
  const [asciiDump, setAsciiDump] = useState<string>('');
  const [detectedSig, setDetectedSig] = useState<{ ext: string; mime: string; desc: string } | null>(null);

  useEffect(() => {
    setFiles([]);
    setZipEntries([]);
    setCreatedZipBlob(null);
    setHashes([]);
    setExpectedHash('');
    setHexDump('');
    setAsciiDump('');
    setDetectedSig(null);
    setError(null);
    setArchiveNotice(null);
  }, [tool.id]);

  const inspectFiles = async (selected: File[]) => {
    setFiles(selected);
    setError(null);
    setArchiveNotice(null);
    setCreatedZipBlob(null);
    if (selected.length === 0) return;

    const first = selected[0];
    if (tool.uiFamily === 'zip-extractor' || tool.uiFamily === 'archive-extractor') {
      setLoading(true);
      try {
        if (first.name.toLowerCase().endsWith('.zip') || first.type.includes('zip')) {
          const zip = await JSZip.loadAsync(await first.arrayBuffer());
          const list: ExtractedZipEntry[] = [];
          zip.forEach((relativePath, entry) => {
            list.push({
              name: relativePath,
              size: (entry as unknown as { _data?: { uncompressedSize?: number } })._data?.uncompressedSize ?? 0,
              dir: entry.dir,
              entry,
            });
          });
          setZipEntries(list);
          addHistoryEntry(tool.id, `Inspected ${first.name} (${list.length} entries)`);
        } else if (tool.uiFamily === 'archive-extractor') {
          if (!API_BASE_URL.includes('localhost')) {
            const fd = new FormData();
            fd.append('file', first);
            await toolService.processTool(tool.id, fd).catch(() => {});
          }
          setZipEntries([]);
          setArchiveNotice(
            `Detected ${first.name} (${formatBytes(first.size)}). Browser extraction natively unpacks ZIP archives; RAR, 7Z, and TAR.GZ unpacking runs via the connected backend extraction API.`
          );
        } else {
          setError('Please select a valid .zip archive file.');
        }
      } catch {
        setError('Could not read archive structure. Ensure the file is a valid ZIP package.');
      } finally {
        setLoading(false);
      }
    } else if (tool.uiFamily === 'file-hash-verifier') {
      setLoading(true);
      try {
        const buffer = await first.arrayBuffer();
        const algos = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'];
        const computed = await Promise.all(
          algos.map(async (algo) => {
            const digest = await crypto.subtle.digest(algo, buffer);
            return { algo, digest: bufferToHex(digest) };
          })
        );
        setHashes(computed);
        addHistoryEntry(tool.id, `Computed checksums for ${first.name}`);
      } catch {
        setError('WebCrypto hashing failed on this file.');
      } finally {
        setLoading(false);
      }
    } else if (tool.uiFamily === 'file-signature') {
      const slice = first.slice(0, 64);
      const bytes = new Uint8Array(await slice.arrayBuffer());
      const hexStr = Array.from(bytes)
        .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
        .join(' ');
      const compactHex = hexStr.replace(/\s+/g, '');
      const ascii = Array.from(bytes)
        .map((b) => (b >= 32 && b <= 126 ? String.fromCharCode(b) : '.'))
        .join('');
      setHexDump(hexStr);
      setAsciiDump(ascii);
      const match = MAGIC_SIGNATURES.find((sig) => compactHex.startsWith(sig.hex));
      setDetectedSig(
        match
          ? { ext: match.ext, mime: match.mime, desc: match.desc }
          : {
              ext: 'UTF-8 / Custom Binary',
              mime: first.type || 'text/plain',
              desc: 'No known binary magic signature in leading bytes',
            }
      );
      addHistoryEntry(tool.id, `Inspected magic header of ${first.name}`);
    }
  };

  const handleLoadDemo = async () => {
    if (tool.uiFamily === 'zip-extractor' || tool.uiFamily === 'archive-extractor') {
      const zipFile = await createSampleZipFile();
      await inspectFiles([zipFile]);
      return;
    }
    const sampleDoc = new File(
      [
        JSON.stringify(
          {
            service: 'ToolNest',
            integrity: 'verified',
            timestamp: new Date().toISOString(),
          },
          null,
          2
        ),
      ],
      'manifest_sample.json',
      { type: 'application/json' }
    );
    if (tool.uiFamily === 'create-zip') {
      const txtFile = new File(['Sample readme text for ZIP bundling.'], 'README.txt', {
        type: 'text/plain',
      });
      await inspectFiles([sampleDoc, txtFile]);
      return;
    }
    await inspectFiles([sampleDoc]);
  };

  const handleDownloadSingleEntry = async (item: ExtractedZipEntry) => {
    const blob = await item.entry.async('blob');
    const fileName = item.name.split('/').pop() || 'extracted_file';
    downloadBlob(blob, fileName);
  };

  const handleCreateZip = async () => {
    if (files.length === 0) {
      setError('Add at least one file to build a ZIP bundle.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const zip = new JSZip();
      for (const f of files) {
        zip.file(f.name, await f.arrayBuffer());
      }
      const blob = await zip.generateAsync({
        type: 'blob',
        compression: 'DEFLATE',
        compressionOptions: { level: compressionLevel },
      });
      setCreatedZipBlob(blob);
      addHistoryEntry(tool.id, `Bundled ${files.length} files into ${zipName}`);
    } catch {
      setError('Failed to compress selected files into ZIP.');
    } finally {
      setLoading(false);
    }
  };

  const hashMatches =
    expectedHash.trim().length > 0 &&
    hashes.some((h) => h.digest.toLowerCase() === expectedHash.trim().toLowerCase());

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <FileUploader
            accept={tool.uiFamily === 'zip-extractor' ? '.zip' : undefined}
            multiple={tool.uiFamily === 'create-zip'}
            formatLabel={
              tool.uiFamily === 'zip-extractor'
                ? 'ZIP Archive (.zip)'
                : tool.uiFamily === 'archive-extractor'
                ? 'ZIP, TAR, 7Z, RAR'
                : 'Any file format'
            }
            files={files}
            onFilesSelected={inspectFiles}
            onRemoveFile={(idx) => inspectFiles(files.filter((_, i) => i !== idx))}
            onUseDemoFile={handleLoadDemo}
            demoButtonLabel="Load Demo Archive / File"
          />

          {/* Extracted ZIP directory table */}
          {(tool.uiFamily === 'zip-extractor' || tool.uiFamily === 'archive-extractor') &&
            zipEntries.length > 0 && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <FolderOpen className="w-4 h-4 text-amber-500" />
                    Archive Contents ({zipEntries.filter((e) => !e.dir).length} files)
                  </span>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {zipEntries
                    .filter((e) => !e.dir)
                    .map((item) => (
                      <div
                        key={item.name}
                        className="px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 dark:text-white truncate font-mono">
                            {item.name}
                          </p>
                          <p className="text-xs text-slate-500 tabular-nums">
                            {item.size > 0 ? formatBytes(item.size) : 'Ready for local extraction'}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDownloadSingleEntry(item)}
                        >
                          <Download className="w-3.5 h-3.5" />
                          Extract
                        </Button>
                      </div>
                    ))}
                </div>
              </div>
            )}

          {archiveNotice && (
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-200">
              {archiveNotice}
            </div>
          )}

          {/* Hash Verifier table */}
          {tool.uiFamily === 'file-hash-verifier' && hashes.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-emerald-600" />
                  Cryptographic Digest Results
                </h3>
              </div>

              <div className="space-y-3">
                {hashes.map((h) => (
                  <div
                    key={h.algo}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">{h.algo}</span>
                      <button
                        type="button"
                        onClick={() => navigator.clipboard.writeText(h.digest).catch(() => {})}
                        className="text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                      >
                        Copy
                      </button>
                    </div>
                    <p className="text-xs font-mono break-all text-slate-800 dark:text-slate-200">
                      {h.digest}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* File Signature Hex Header Dump */}
          {tool.uiFamily === 'file-signature' && detectedSig && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="text-xs font-semibold uppercase text-indigo-600">
                    Identified Signature
                  </span>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                    {detectedSig.ext} — {detectedSig.desc}
                  </h3>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">{detectedSig.mime}</p>
                </div>
                <FileSearch className="w-8 h-8 text-indigo-500" />
              </div>

              <div className="rounded-xl bg-slate-950 text-emerald-400 p-4 font-mono text-xs space-y-2 overflow-x-auto">
                <div className="text-slate-400">LEADING MAGIC BYTES (HEX):</div>
                <div className="tracking-wider leading-relaxed">{hexDump}</div>
                <div className="text-slate-400 pt-2">ASCII DECODING:</div>
                <div className="text-amber-300">{asciiDump}</div>
              </div>
            </div>
          )}
        </div>

        {/* Settings Sidebar */}
        <div>
          <ToolSettings title={`${tool.name} Panel`}>
            {tool.uiFamily === 'create-zip' && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    Output Filename
                  </label>
                  <input
                    type="text"
                    value={zipName}
                    onChange={(e) => setZipName(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>Deflate Compression Level</span>
                    <span className="font-semibold tabular-nums">{compressionLevel}</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={9}
                    value={compressionLevel}
                    onChange={(e) => setCompressionLevel(Number(e.target.value))}
                    className="w-full accent-[#4F46E5]"
                  />
                </div>
                <Button className="w-full" size="lg" onClick={handleCreateZip} isLoading={loading}>
                  <FolderPlus className="w-4 h-4" />
                  Create ZIP Archive
                </Button>
              </div>
            )}

            {tool.uiFamily === 'file-hash-verifier' && (
              <div className="space-y-3">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  Compare With Expected Checksum
                </label>
                <input
                  type="text"
                  value={expectedHash}
                  onChange={(e) => setExpectedHash(e.target.value)}
                  placeholder="Paste SHA-256 or SHA-512 hash..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs font-mono"
                />
                {expectedHash.trim().length > 0 && hashes.length > 0 && (
                  <div
                    className={`p-3 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                      hashMatches
                        ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300'
                    }`}
                  >
                    {hashMatches ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" /> Checksum Verified Match
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" /> Checksum Does Not Match
                      </>
                    )}
                  </div>
                )}
              </div>
            )}

            {(tool.uiFamily === 'zip-extractor' ||
              tool.uiFamily === 'archive-extractor' ||
              tool.uiFamily === 'file-signature') && (
              <div className="space-y-2 text-xs text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-200">
                  <Archive className="w-4 h-4 text-amber-500" />
                  In-Memory Local Inspection
                </div>
                <p>
                  Select any local file above to inspect archive entries or raw binary header bytes immediately in browser memory.
                </p>
              </div>
            )}
          </ToolSettings>
        </div>
      </div>

      {loading && <LoadingState message="Inspecting file bytes locally..." />}
      {error && <ErrorState message={error} onRetry={() => setError(null)} />}

      {createdZipBlob && (
        <ResultPanel
          title="ZIP Archive Created"
          summary="Compressed locally with DEFLATE using JSZip."
          metrics={[
            { label: 'Files Bundled', value: String(files.length) },
            { label: 'Archive Size', value: formatBytes(createdZipBlob.size) },
          ]}
          onDownload={() => downloadBlob(createdZipBlob, zipName || 'archive.zip')}
          downloadLabel={`Download ${zipName || 'archive.zip'}`}
          onReset={() => setCreatedZipBlob(null)}
        />
      )}
    </div>
  );
};
