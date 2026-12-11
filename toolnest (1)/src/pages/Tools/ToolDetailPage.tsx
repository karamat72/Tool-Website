import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, SearchX } from 'lucide-react';
import { getToolById, ToolUiFamily } from '../../data/tools';
import { ToolPageShell } from '../../components/tools/ToolPageShell';
import { PublicLayout } from '../../components/layout/PublicLayout';
import { PdfToolsSuite } from '../../tool-pages/pdf/PdfToolsSuite';
import { ImageToolsSuite } from '../../tool-pages/image/ImageToolsSuite';
import { AudioVideoSuite } from '../../tool-pages/audio-video/AudioVideoSuite';
import { FileToolsSuite } from '../../tool-pages/file/FileToolsSuite';
import { DeveloperTextSuite } from '../../tool-pages/developer-text/DeveloperTextSuite';
import { CalculatorsSuite } from '../../tool-pages/calculators/CalculatorsSuite';
import { CryptoToolsSuite } from '../../tool-pages/crypto/CryptoToolsSuite';
import { CreatorBusinessSuite } from '../../tool-pages/creator-business/CreatorBusinessSuite';

const PDF_FAMILIES: Set<ToolUiFamily> = new Set([
  'pdf-compress',
  'pdf-merge',
  'pdf-split',
  'pdf-rotate',
  'pdf-reorder',
  'pdf-to-jpg',
  'jpg-to-pdf',
  'pdf-sign',
  'pdf-protect',
  'pdf-unlock',
  'pdf-watermark',
  'pdf-page-numbers',
  'pdf-to-word',
  'word-to-pdf',
  'pdf-ocr',
  'pdf-crop',
  'pdf-editor-studio',
  'html-to-pdf',
  'markdown-to-pdf',
  'remove-pdf-stamps',
]);

const IMAGE_FAMILIES: Set<ToolUiFamily> = new Set([
  'image-resize',
  'image-compress',
  'image-convert',
  'image-cropper',
  'image-upscale',
  'screenshot-beautifier',
  'color-picker-image',
  'photo-collage',
  'meme-generator',
  'photo-watermark',
  'round-corners',
  'blur-background',
  'bg-remover',
  'change-bg-color',
  'passport-photo',
  'remove-exif',
  'object-remover',
]);

const AUDIO_VIDEO_FAMILIES: Set<ToolUiFamily> = new Set([
  'video-trimmer',
  'audio-waveform',
  'audio-video-to-text',
  'text-to-speech',
  'video-compressor',
  'video-converter',
  'extract-frames',
  'audio-converter',
  'mp4-to-mp3',
  'video-to-gif',
  'gif-maker-images',
  'gif-compressor',
]);

const FILE_FAMILIES: Set<ToolUiFamily> = new Set([
  'zip-extractor',
  'archive-extractor',
  'create-zip',
  'file-hash-verifier',
  'file-signature',
]);

const DEV_TEXT_FAMILIES: Set<ToolUiFamily> = new Set([
  'base64-codec',
  'case-converter',
  'word-counter',
  'url-codec',
  'json-formatter',
  'jwt-debugger',
  'regex-tester',
  'markdown-editor',
  'diff-checker',
  'qr-code-generator',
  'svg-to-canvas',
  'svg-optimizer',
  'csv-to-json',
  'prompt-formatter',
  'subnet-calculator',
  'uuid-generator',
]);

const CALCULATOR_FAMILIES: Set<ToolUiFamily> = new Set([
  'time-zone-converter',
  'currency-converter',
  'bmi-calculator',
  'calorie-calculator',
  'salary-hourly',
  'age-calculator',
  'profit-margin',
  'date-difference',
  'emi-calculator',
  'percentage-calculator',
  'gst-vat-calculator',
  'discount-calculator',
]);

const CRYPTO_FAMILIES: Set<ToolUiFamily> = new Set([
  'hex-dec-bin',
  'token-decimals',
  'multi-hash',
  'bip39-mnemonic',
  'function-selector',
  'evm-gas-estimator',
  'btc-satoshi',
  'crypto-address-validator',
  'unix-timestamp',
  'eth-wei',
  'keccak256',
  'evm-calldata',
  'abi-codec',
  'eth-checksum',
  'solana-base58',
  'sol-lamports',
  'solana-tx-fee',
  'solana-pda',
  'spl-token-inspector',
]);

export const ToolDetailPage: React.FC = () => {
  const { toolId } = useParams<{ toolId: string }>();
  const tool = toolId ? getToolById(toolId) : undefined;

  if (!tool) {
    return (
      <PublicLayout>
        <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 flex items-center justify-center mx-auto">
            <SearchX className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Tool not found</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            The requested utility could not be located in the ToolNest directory.
          </p>
          <Link
            to="/tools"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#4F46E5] text-white text-sm font-semibold hover:bg-[#4338CA]"
          >
            <ArrowLeft className="w-4 h-4" /> Browse All Tools
          </Link>
        </div>
      </PublicLayout>
    );
  }

  let suiteElement: React.ReactNode;
  if (PDF_FAMILIES.has(tool.uiFamily)) {
    suiteElement = <PdfToolsSuite tool={tool} />;
  } else if (IMAGE_FAMILIES.has(tool.uiFamily)) {
    suiteElement = <ImageToolsSuite tool={tool} />;
  } else if (AUDIO_VIDEO_FAMILIES.has(tool.uiFamily)) {
    suiteElement = <AudioVideoSuite tool={tool} />;
  } else if (FILE_FAMILIES.has(tool.uiFamily)) {
    suiteElement = <FileToolsSuite tool={tool} />;
  } else if (DEV_TEXT_FAMILIES.has(tool.uiFamily)) {
    suiteElement = <DeveloperTextSuite tool={tool} />;
  } else if (CALCULATOR_FAMILIES.has(tool.uiFamily)) {
    suiteElement = <CalculatorsSuite tool={tool} />;
  } else if (CRYPTO_FAMILIES.has(tool.uiFamily)) {
    suiteElement = <CryptoToolsSuite tool={tool} />;
  } else {
    suiteElement = <CreatorBusinessSuite tool={tool} />;
  }

  return <ToolPageShell tool={tool}>{suiteElement}</ToolPageShell>;
};
