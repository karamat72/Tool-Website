import { AuthUser } from '../services/authService';
import { HistoryEntry } from '../services/historyService';
import { WorkflowPreset } from '../services/favoriteService';

export const PREVIEW_USER: AuthUser = {
  id: 'usr_preview_01',
  name: 'Alex Morgan',
  email: 'alex.morgan@example.com',
  avatarUrl: '/src/assets/images/user_avatar_alex_1796913661527.jpg',
  tier: 'Pro Plan Unlimited',
  emailVerified: true,
  createdAt: '2026-01-15T10:00:00.000Z',
};

export const PREVIEW_FAVORITE_IDS: string[] = [
  'compress-pdf',
  'background-remover',
  'mp4-to-mp3',
  'json-formatter',
  'image-resizer',
  'qr-code-generator',
  'merge-pdf',
  'solana-base58',
];

export const PREVIEW_HISTORY_ENTRIES: HistoryEntry[] = [
  {
    id: 'hist_1',
    toolId: 'compress-pdf',
    toolName: 'Compress PDF',
    category: 'PDF Tools',
    summary: 'Lossless level • -64% footprint',
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'hist_2',
    toolId: 'json-formatter',
    toolName: 'JSON Formatter & Validator',
    category: 'Developer & Text',
    summary: 'Minified schema validation • 24 KB',
    timestamp: new Date(Date.now() - 3.5 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'hist_3',
    toolId: 'background-remover',
    toolName: 'Background Remover',
    category: 'Removal Tools',
    summary: 'Alpha transparency mask • PNG export',
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'hist_4',
    toolId: 'qr-code-generator',
    toolName: 'QR Code Generator',
    category: 'Developer & Text',
    summary: 'Vector SVG generated • Error correction H',
    timestamp: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'hist_5',
    toolId: 'mp4-to-mp3',
    toolName: 'MP4 to MP3',
    category: 'Audio & Video',
    summary: '320 kbps • Constant Bitrate (CBR)',
    timestamp: new Date(Date.now() - 26 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'hist_6',
    toolId: 'image-resizer',
    toolName: 'Image Resizer',
    category: 'Image Tools',
    summary: '1920 x 1080 • Lanczos filter',
    timestamp: new Date(Date.now() - 29 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'hist_7',
    toolId: 'merge-pdf',
    toolName: 'Merge PDF',
    category: 'PDF Tools',
    summary: '4 files combined • Total 18 pages',
    timestamp: new Date(Date.now() - 32 * 60 * 60 * 1000).toISOString(),
  },
];

export const PREVIEW_WORKFLOW_PRESETS: WorkflowPreset[] = [
  {
    id: 'wf_1',
    name: 'Client Document Pack',
    toolIds: ['merge-pdf', 'compress-pdf', 'protect-pdf'],
    createdAt: '2026-03-10T09:00:00.000Z',
  },
  {
    id: 'wf_2',
    name: 'Social Asset Pipeline',
    toolIds: ['background-remover', 'image-resizer', 'image-compressor'],
    createdAt: '2026-03-18T14:30:00.000Z',
  },
];
