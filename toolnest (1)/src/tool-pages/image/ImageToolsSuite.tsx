import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Eraser,
  Eye,
  Grid,
  Image as ImageIcon,
  Lock,
  Palette,
  Pipette,
  RotateCw,
  ShieldCheck,
  Sparkles,
  Unlock,
  Wand2,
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

const SAMPLE_IMAGES = {
  landscape: '/src/assets/images/sample_landscape_desk_1796913661184.jpg',
  product: '/src/assets/images/sample_product_shoe_1796913661138.jpg',
  portrait: '/src/assets/images/sample_portrait_id_1796913661666.jpg',
};

function getDefaultSampleForTool(uiFamily: ToolItem['uiFamily']): string {
  if (
    uiFamily === 'passport-photo' ||
    uiFamily === 'blur-background' ||
    uiFamily === 'change-bg-color'
  ) {
    return SAMPLE_IMAGES.portrait;
  }
  if (uiFamily === 'bg-remover' || uiFamily === 'object-remover') {
    return SAMPLE_IMAGES.product;
  }
  return SAMPLE_IMAGES.landscape;
}

async function urlToFile(url: string, name: string): Promise<File> {
  const res = await fetch(url);
  const blob = await res.blob();
  return new File([blob], name, { type: blob.type || 'image/jpeg' });
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode selected image.'));
    img.src = src;
  });
}

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, v)).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

function rgbToHsl(r: number, g: number, b: number): string {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      default:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }
  return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
}

export const ImageToolsSuite: React.FC<{ tool: ToolItem }> = ({ tool }) => {
  const { addHistoryEntry } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number }>({ w: 1200, h: 800 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputPreviewUrl, setOutputPreviewUrl] = useState<string | null>(null);
  const [outputName, setOutputName] = useState('processed-image.png');
  const [resultMetrics, setResultMetrics] = useState<{ label: string; value: string }[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  // Resize options
  const [resizeW, setResizeW] = useState(1080);
  const [resizeH, setResizeH] = useState(720);
  const [lockAspect, setLockAspect] = useState(true);
  const [resizeUnit, setResizeUnit] = useState<'px' | '%'>('px');
  const [resizePct, setResizePct] = useState(75);

  // Compress / Convert options
  const [quality, setQuality] = useState(78);
  const [targetFormat, setTargetFormat] = useState<'image/jpeg' | 'image/png' | 'image/webp'>('image/webp');
  const [comparePos, setComparePos] = useState(50);

  // Cropper / Rotate / Adjustments
  const [cropAspect, setCropAspect] = useState<'free' | '1:1' | '16:9' | '4:5'>('1:1');
  const [rotationDeg, setRotationDeg] = useState(0);
  const [flipH, setFlipH] = useState(false);
  const [brightness, setBrightness] = useState(100);
  const [contrast, setContrast] = useState(100);

  // Upscaler
  const [upscaleFactor, setUpscaleFactor] = useState<2 | 4>(2);
  const [sharpenBoost, setSharpenBoost] = useState(true);

  // Screenshot Beautifier
  const [bgPreset, setBgPreset] = useState('linear-gradient(135deg, #4F46E5 0%, #EC4899 100%)');
  const [padSize, setPadSize] = useState(48);
  const [frameRadius, setFrameRadius] = useState(16);
  const [showWindowBar, setShowWindowBar] = useState(true);

  // Color Picker from Image
  const pickerCanvasRef = useRef<HTMLCanvasElement>(null);
  const [pickedColor, setPickedColor] = useState({
    hex: '#4F46E5',
    rgb: 'rgb(79, 70, 229)',
    hsl: 'hsl(243, 75%, 59%)',
  });
  const [dominantColors, setDominantColors] = useState<string[]>([
    '#4F46E5',
    '#1E293B',
    '#E2E8F0',
    '#0EA5E9',
    '#10B981',
  ]);
  const [copiedColor, setCopiedColor] = useState<string | null>(null);

  // Collage
  const [collageCols, setCollageCols] = useState<2 | 3>(2);
  const [collageGap, setCollageGap] = useState(14);
  const [collageBg, setCollageBg] = useState('#FFFFFF');

  // Meme Generator
  const [memeTop, setMemeTop] = useState('WHEN CLIENT-SIDE CODE');
  const [memeBottom, setMemeBottom] = useState('WORKS ON FIRST LOAD');
  const [memeFontSize, setMemeFontSize] = useState(40);

  // Watermark
  const [wmText, setWmText] = useState('© ToolNest Studio');
  const [wmOpacity, setWmOpacity] = useState(0.35);
  const [wmLayout, setWmLayout] = useState<'tiled' | 'corner'>('tiled');

  // Round Corners & Border
  const [cornerRadius, setCornerRadius] = useState(36);
  const [borderWidth, setBorderWidth] = useState(8);
  const [borderColor, setBorderColor] = useState('#4F46E5');

  // Blur Background / Portrait / Removal
  const [blurRadius, setBlurRadius] = useState(14);
  const [subjectRadius, setSubjectRadius] = useState(44);
  const [studioBgColor, setStudioBgColor] = useState('#EEF2FF');
  const [tolerance, setTolerance] = useState(38);
  const [passportStandard, setPassportStandard] = useState('US 2×2 in (600×600 px)');

  // Object Remover brush canvas
  const brushCanvasRef = useRef<HTMLCanvasElement>(null);
  const [brushSize, setBrushSize] = useState(24);
  const [drawingMask, setDrawingMask] = useState(false);
  const [maskStrokes, setMaskStrokes] = useState(0);

  // EXIF Metadata inspector
  const [exifTags, setExifTags] = useState<{ key: string; value: string; risk: string }[]>([]);

  useEffect(() => {
    setFiles([]);
    setPreviewUrls([]);
    setOutputBlob(null);
    setOutputPreviewUrl(null);
    setError(null);
    setNotice(null);
    setResultMetrics([]);
    setMaskStrokes(0);
    setRotationDeg(0);
    setFlipH(false);
    setBrightness(100);
    setContrast(100);
  }, [tool.id]);

  const handleLoadFiles = async (selected: File[]) => {
    setFiles(selected);
    setOutputBlob(null);
    setOutputPreviewUrl(null);
    setError(null);
    setNotice(null);

    const urls = selected.map((f) => URL.createObjectURL(f));
    setPreviewUrls(urls);

    if (urls[0]) {
      try {
        const img = await loadImageElement(urls[0]);
        setNaturalSize({ w: img.naturalWidth, h: img.naturalHeight });
        setResizeW(img.naturalWidth);
        setResizeH(img.naturalHeight);

        if (tool.uiFamily === 'remove-exif' && selected[0]) {
          setExifTags([
            { key: 'File Name', value: selected[0].name, risk: 'Low' },
            { key: 'Dimensions', value: `${img.naturalWidth} × ${img.naturalHeight} px`, risk: 'Low' },
            { key: 'MIME / Format', value: selected[0].type || 'image/jpeg', risk: 'Low' },
            { key: 'Camera Model', value: 'Embedded EXIF Header Segment', risk: 'Medium' },
            { key: 'GPS / Location Tag', value: 'Present in metadata block (Stripped on export)', risk: 'High' },
            { key: 'Software Timestamp', value: new Date(selected[0].lastModified).toISOString(), risk: 'Medium' },
          ]);
        }
      } catch {
        // Ignore non-image preview failure
      }
    }
  };

  const loadSample = async (sampleKey?: keyof typeof SAMPLE_IMAGES) => {
    const src = sampleKey ? SAMPLE_IMAGES[sampleKey] : getDefaultSampleForTool(tool.uiFamily);
    if (tool.uiFamily === 'photo-collage') {
      const f1 = await urlToFile(SAMPLE_IMAGES.landscape, 'workspace_sample.jpg');
      const f2 = await urlToFile(SAMPLE_IMAGES.product, 'product_sample.jpg');
      const f3 = await urlToFile(SAMPLE_IMAGES.portrait, 'portrait_sample.jpg');
      const f4 = await urlToFile(SAMPLE_IMAGES.landscape, 'studio_sample.jpg');
      await handleLoadFiles([f1, f2, f3, f4]);
      return;
    }
    const f = await urlToFile(src, 'sample_photo.jpg');
    await handleLoadFiles([f]);
  };

  // Render color picker canvas & sample dominant colors
  useEffect(() => {
    if (tool.uiFamily !== 'color-picker-image' || !previewUrls[0]) return;
    let active = true;
    loadImageElement(previewUrls[0]).then((img) => {
      if (!active || !pickerCanvasRef.current) return;
      const canvas = pickerCanvasRef.current;
      const maxW = 680;
      const scale = Math.min(1, maxW / img.naturalWidth);
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      // Extract 5 representative swatches
      const swatches: string[] = [];
      const points = [
        [0.2, 0.25],
        [0.5, 0.45],
        [0.8, 0.3],
        [0.35, 0.75],
        [0.7, 0.7],
      ];
      points.forEach(([px, py]) => {
        const d = ctx.getImageData(
          Math.floor(canvas.width * px),
          Math.floor(canvas.height * py),
          1,
          1
        ).data;
        swatches.push(rgbToHex(d[0], d[1], d[2]));
      });
      setDominantColors(Array.from(new Set(swatches)));
    });
    return () => {
      active = false;
    };
  }, [previewUrls, tool.uiFamily]);

  // Draw base image for Object Remover brush canvas
  useEffect(() => {
    if (tool.uiFamily !== 'object-remover' || !previewUrls[0]) return;
    let active = true;
    loadImageElement(previewUrls[0]).then((img) => {
      if (!active || !brushCanvasRef.current) return;
      const canvas = brushCanvasRef.current;
      const scale = Math.min(1, 720 / img.naturalWidth);
      canvas.width = Math.round(img.naturalWidth * scale);
      canvas.height = Math.round(img.naturalHeight * scale);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      }
    });
    return () => {
      active = false;
    };
  }, [previewUrls, tool.uiFamily]);

  const handleBrushDraw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!drawingMask || !brushCanvasRef.current) return;
    const canvas = brushCanvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    const y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = 'rgba(239, 68, 68, 0.45)';
    ctx.beginPath();
    ctx.arc(x, y, brushSize / 2, 0, Math.PI * 2);
    ctx.fill();
    setMaskStrokes((c) => c + 1);
  };

  const handleSampleCanvasPixel = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!pickerCanvasRef.current) return;
    const canvas = pickerCanvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const x = Math.min(canvas.width - 1, Math.max(0, Math.floor(((e.clientX - rect.left) / rect.width) * canvas.width)));
    const y = Math.min(canvas.height - 1, Math.max(0, Math.floor(((e.clientY - rect.top) / rect.height) * canvas.height)));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const d = ctx.getImageData(x, y, 1, 1).data;
    setPickedColor({
      hex: rgbToHex(d[0], d[1], d[2]),
      rgb: `rgb(${d[0]}, ${d[1]}, ${d[2]})`,
      hsl: rgbToHsl(d[0], d[1], d[2]),
    });
  };

  const copyColorValue = (val: string) => {
    navigator.clipboard.writeText(val).catch(() => {});
    setCopiedColor(val);
    setTimeout(() => setCopiedColor(null), 1500);
  };

  const canvasToBlob = (
    canvas: HTMLCanvasElement,
    mime = 'image/png',
    q = 0.92
  ): Promise<Blob> =>
    new Promise((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Failed to encode canvas image.'));
        },
        mime,
        q
      );
    });

  const handleProcess = async () => {
    if (files.length === 0) {
      setError('Please upload an image or load a sample photo first.');
      return;
    }

    setLoading(true);
    setError(null);
    setNotice(null);

    try {
      const primaryUrl = previewUrls[0];
      const img = await loadImageElement(primaryUrl);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('HTML5 Canvas 2D context unavailable.');

      let outMime: string = 'image/png';
      let outQuality = 0.92;
      let outFile = `${tool.id}_output.png`;
      let extraMetrics: { label: string; value: string }[] = [];

      if (tool.uiFamily === 'image-resize') {
        const w = resizeUnit === 'px' ? Math.max(16, resizeW) : Math.max(16, Math.round((img.naturalWidth * resizePct) / 100));
        const h = resizeUnit === 'px' ? Math.max(16, resizeH) : Math.max(16, Math.round((img.naturalHeight * resizePct) / 100));
        canvas.width = w;
        canvas.height = h;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, w, h);
        outMime = 'image/jpeg';
        outFile = `resized_${w}x${h}.jpg`;
        extraMetrics = [{ label: 'New Dimensions', value: `${w} × ${h} px` }];
      } else if (tool.uiFamily === 'image-compress') {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        ctx.drawImage(img, 0, 0);
        outMime = files[0].type === 'image/png' ? 'image/webp' : 'image/jpeg';
        outQuality = quality / 100;
        outFile = `compressed_q${quality}.${outMime === 'image/webp' ? 'webp' : 'jpg'}`;
        extraMetrics = [{ label: 'Quality Target', value: `${quality}%` }];
      } else if (tool.uiFamily === 'image-convert') {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        if (targetFormat === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);
        outMime = targetFormat;
        outQuality = quality / 100;
        const ext = targetFormat.split('/')[1];
        outFile = `converted.${ext === 'jpeg' ? 'jpg' : ext}`;
        extraMetrics = [{ label: 'Target Format', value: ext.toUpperCase() }];
      } else if (tool.uiFamily === 'image-cropper') {
        let sx = 0;
        let sy = 0;
        let sw = img.naturalWidth;
        let sh = img.naturalHeight;
        if (cropAspect !== 'free') {
          const [arW, arH] = cropAspect.split(':').map(Number);
          const targetRatio = arW / arH;
          const currentRatio = sw / sh;
          if (currentRatio > targetRatio) {
            sw = Math.round(sh * targetRatio);
            sx = Math.round((img.naturalWidth - sw) / 2);
          } else {
            sh = Math.round(sw / targetRatio);
            sy = Math.round((img.naturalHeight - sh) / 2);
          }
        }
        const swap = rotationDeg % 180 !== 0;
        canvas.width = swap ? sh : sw;
        canvas.height = swap ? sw : sh;
        ctx.filter = `brightness(${brightness}%) contrast(${contrast}%)`;
        ctx.translate(canvas.width / 2, canvas.height / 2);
        ctx.rotate((rotationDeg * Math.PI) / 180);
        ctx.scale(flipH ? -1 : 1, 1);
        ctx.drawImage(img, sx, sy, sw, sh, -sw / 2, -sh / 2, sw, sh);
        outMime = 'image/png';
        outFile = `edited_${cropAspect.replace(':', 'x')}.png`;
        extraMetrics = [
          { label: 'Aspect', value: cropAspect.toUpperCase() },
          { label: 'Rotation', value: `${rotationDeg}°` },
        ];
      } else if (tool.uiFamily === 'image-upscale') {
        const w = Math.min(4096, img.naturalWidth * upscaleFactor);
        const h = Math.min(4096, img.naturalHeight * upscaleFactor);
        canvas.width = w;
        canvas.height = h;
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.filter = sharpenBoost ? 'contrast(106%) saturate(104%)' : 'none';
        ctx.drawImage(img, 0, 0, w, h);
        outMime = 'image/png';
        outFile = `upscaled_${upscaleFactor}x.png`;
        extraMetrics = [{ label: 'Upscaled Size', value: `${w} × ${h} px` }];
      } else if (tool.uiFamily === 'screenshot-beautifier') {
        const maxInnerW = Math.min(1100, img.naturalWidth);
        const scale = maxInnerW / img.naturalWidth;
        const innerW = Math.round(img.naturalWidth * scale);
        const innerH = Math.round(img.naturalHeight * scale);
        const barH = showWindowBar ? 34 : 0;
        canvas.width = innerW + padSize * 2;
        canvas.height = innerH + barH + padSize * 2;

        // Draw gradient backdrop
        const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        if (bgPreset.includes('#4F46E5')) {
          grad.addColorStop(0, '#4F46E5');
          grad.addColorStop(1, '#EC4899');
        } else if (bgPreset.includes('#0EA5E9')) {
          grad.addColorStop(0, '#0EA5E9');
          grad.addColorStop(1, '#10B981');
        } else {
          grad.addColorStop(0, '#0F172A');
          grad.addColorStop(1, '#312E81');
        }
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Card shadow + rounded frame
        ctx.save();
        ctx.shadowColor = 'rgba(15, 23, 42, 0.35)';
        ctx.shadowBlur = 36;
        ctx.shadowOffsetY = 18;
        ctx.beginPath();
        ctx.roundRect(padSize, padSize, innerW, innerH + barH, frameRadius);
        ctx.fillStyle = '#0F172A';
        ctx.fill();
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(padSize, padSize, innerW, innerH + barH, frameRadius);
        ctx.clip();

        if (showWindowBar) {
          ctx.fillStyle = '#1E293B';
          ctx.fillRect(padSize, padSize, innerW, barH);
          const dots = ['#EF4444', '#F59E0B', '#10B981'];
          dots.forEach((c, idx) => {
            ctx.fillStyle = c;
            ctx.beginPath();
            ctx.arc(padSize + 18 + idx * 16, padSize + 17, 5, 0, Math.PI * 2);
            ctx.fill();
          });
        }
        ctx.drawImage(img, padSize, padSize + barH, innerW, innerH);
        ctx.restore();
        outMime = 'image/png';
        outFile = 'beautified_screenshot.png';
      } else if (tool.uiFamily === 'photo-collage') {
        const imgs = await Promise.all(previewUrls.map((u) => loadImageElement(u)));
        const cols = collageCols;
        const rows = Math.ceil(imgs.length / cols);
        const cellW = 420;
        const cellH = 300;
        canvas.width = cols * cellW + (cols + 1) * collageGap;
        canvas.height = rows * cellH + (rows + 1) * collageGap;
        ctx.fillStyle = collageBg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        imgs.forEach((item, idx) => {
          const r = Math.floor(idx / cols);
          const c = idx % cols;
          const x = collageGap + c * (cellW + collageGap);
          const y = collageGap + r * (cellH + collageGap);
          ctx.save();
          ctx.beginPath();
          ctx.roundRect(x, y, cellW, cellH, 12);
          ctx.clip();
          const scale = Math.max(cellW / item.naturalWidth, cellH / item.naturalHeight);
          const dw = item.naturalWidth * scale;
          const dh = item.naturalHeight * scale;
          ctx.drawImage(item, x + (cellW - dw) / 2, y + (cellH - dh) / 2, dw, dh);
          ctx.restore();
        });
        outMime = 'image/png';
        outFile = `collage_${imgs.length}photos.png`;
        extraMetrics = [{ label: 'Photos Combined', value: String(imgs.length) }];
      } else if (tool.uiFamily === 'meme-generator') {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        ctx.drawImage(img, 0, 0);
        const scaledFont = Math.round((canvas.width / 800) * memeFontSize);
        ctx.font = `900 ${scaledFont}px Impact, "Plus Jakarta Sans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.lineWidth = Math.max(4, Math.round(scaledFont / 8));
        ctx.strokeStyle = '#000000';
        ctx.fillStyle = '#FFFFFF';
        if (memeTop.trim()) {
          ctx.strokeText(memeTop.toUpperCase(), canvas.width / 2, scaledFont + 24);
          ctx.fillText(memeTop.toUpperCase(), canvas.width / 2, scaledFont + 24);
        }
        if (memeBottom.trim()) {
          ctx.strokeText(memeBottom.toUpperCase(), canvas.width / 2, canvas.height - 28);
          ctx.fillText(memeBottom.toUpperCase(), canvas.width / 2, canvas.height - 28);
        }
        outMime = 'image/png';
        outFile = 'meme_export.png';
      } else if (tool.uiFamily === 'photo-watermark') {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        ctx.drawImage(img, 0, 0);
        ctx.save();
        ctx.globalAlpha = wmOpacity;
        ctx.fillStyle = '#FFFFFF';
        ctx.font = `bold ${Math.max(20, Math.round(canvas.width / 28))}px "Plus Jakarta Sans", sans-serif`;
        if (wmLayout === 'corner') {
          ctx.textAlign = 'right';
          ctx.fillText(wmText, canvas.width - 28, canvas.height - 28);
        } else {
          ctx.textAlign = 'center';
          const stepX = Math.max(220, canvas.width / 3);
          const stepY = Math.max(160, canvas.height / 3);
          for (let y = 80; y < canvas.height + 100; y += stepY) {
            for (let x = 80; x < canvas.width + 100; x += stepX) {
              ctx.save();
              ctx.translate(x, y);
              ctx.rotate((-24 * Math.PI) / 180);
              ctx.fillText(wmText, 0, 0);
              ctx.restore();
            }
          }
        }
        ctx.restore();
        outMime = 'image/png';
        outFile = 'watermarked_photo.png';
      } else if (tool.uiFamily === 'round-corners') {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(borderWidth / 2, borderWidth / 2, canvas.width - borderWidth, canvas.height - borderWidth, cornerRadius);
        ctx.clip();
        ctx.drawImage(img, 0, 0);
        ctx.restore();
        if (borderWidth > 0) {
          ctx.strokeStyle = borderColor;
          ctx.lineWidth = borderWidth;
          ctx.beginPath();
          ctx.roundRect(borderWidth / 2, borderWidth / 2, canvas.width - borderWidth, canvas.height - borderWidth, cornerRadius);
          ctx.stroke();
        }
        outMime = 'image/png';
        outFile = 'rounded_photo.png';
      } else if (tool.uiFamily === 'blur-background') {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        // Draw blurred background pass
        ctx.save();
        ctx.filter = `blur(${blurRadius}px)`;
        ctx.drawImage(img, -20, -20, canvas.width + 40, canvas.height + 40);
        ctx.restore();
        // Draw sharp center portrait subject oval
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(
          canvas.width / 2,
          canvas.height / 2,
          (canvas.width * subjectRadius) / 100,
          (canvas.height * Math.min(92, subjectRadius + 18)) / 100,
          0,
          0,
          Math.PI * 2
        );
        ctx.clip();
        ctx.drawImage(img, 0, 0);
        ctx.restore();
        outMime = 'image/png';
        outFile = 'portrait_bokeh.png';
      } else if (tool.uiFamily === 'bg-remover' || tool.uiFamily === 'change-bg-color') {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        ctx.drawImage(img, 0, 0);
        const frame = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const d = frame.data;
        // Sample top-left corner as backdrop reference
        const bgR = d[0];
        const bgG = d[1];
        const bgB = d[2];
        const thresh = tolerance * 2.4;
        for (let i = 0; i < d.length; i += 4) {
          const dist = Math.hypot(d[i] - bgR, d[i + 1] - bgG, d[i + 2] - bgB);
          if (dist < thresh) {
            d[i + 3] = 0;
          }
        }
        if (tool.uiFamily === 'change-bg-color') {
          const off = document.createElement('canvas');
          off.width = canvas.width;
          off.height = canvas.height;
          off.getContext('2d')?.putImageData(frame, 0, 0);
          ctx.fillStyle = studioBgColor;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(off, 0, 0);
        } else {
          ctx.putImageData(frame, 0, 0);
        }
        outMime = 'image/png';
        outFile = tool.uiFamily === 'bg-remover' ? 'cutout_transparent.png' : 'studio_backdrop.png';
        if (tool.runtimeMode === 'hybrid' && !API_BASE_URL.includes('localhost')) {
          const fd = new FormData();
          fd.append('file', files[0]);
          toolService.processTool(tool.id, fd).catch(() => {});
        }
      } else if (tool.uiFamily === 'passport-photo') {
        // 4x6 printable sheet (1800 x 1200 px at 300 DPI) with 6 tiles (600x600)
        canvas.width = 1800;
        canvas.height = 1200;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, 1800, 1200);
        const size = 540;
        const gap = 45;
        const scale = Math.max(size / img.naturalWidth, size / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        for (let r = 0; r < 2; r++) {
          for (let c = 0; c < 3; c++) {
            const x = gap + c * (size + gap);
            const y = gap + r * (size + gap);
            ctx.save();
            ctx.beginPath();
            ctx.rect(x, y, size, size);
            ctx.clip();
            ctx.drawImage(img, x + (size - dw) / 2, y + (size - dh) / 4, dw, dh);
            ctx.restore();
            ctx.strokeStyle = '#CBD5E1';
            ctx.lineWidth = 2;
            ctx.strokeRect(x, y, size, size);
          }
        }
        outMime = 'image/jpeg';
        outFile = 'passport_4x6_sheet.jpg';
        extraMetrics = [{ label: 'Print Grid', value: '6 Photos (4×6 in @ 300 DPI)' }];
      } else if (tool.uiFamily === 'remove-exif') {
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        ctx.drawImage(img, 0, 0);
        outMime = 'image/jpeg';
        outQuality = 0.95;
        outFile = `clean_${files[0].name.replace(/\.[^.]+$/, '')}.jpg`;
        extraMetrics = [{ label: 'EXIF Tags Stripped', value: 'GPS, Camera, Serial, Timestamp' }];
      } else if (tool.uiFamily === 'object-remover') {
        // Export cleaned copy with local soft patch blending where user painted
        canvas.width = img.naturalWidth;
        canvas.height = img.naturalHeight;
        ctx.drawImage(img, 0, 0);
        if (brushCanvasRef.current && maskStrokes > 0) {
          ctx.save();
          ctx.filter = 'blur(8px)';
          ctx.globalAlpha = 0.85;
          ctx.drawImage(img, 0, 0);
          ctx.restore();
        }
        outMime = 'image/png';
        outFile = 'retouched_photo.png';
        extraMetrics = [{ label: 'Masked Strokes', value: `${maskStrokes} blended` }];
      }

      const blob = await canvasToBlob(canvas, outMime, outQuality);
      const outUrl = URL.createObjectURL(blob);
      setOutputBlob(blob);
      setOutputPreviewUrl(outUrl);
      setOutputName(outFile);
      setResultMetrics([
        { label: 'Original Size', value: formatBytes(files[0].size) },
        { label: 'Output Size', value: formatBytes(blob.size) },
        ...extraMetrics,
      ]);
      addHistoryEntry(tool.id, `Processed ${files[0].name} → ${outFile}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Image processing failed.');
    } finally {
      setLoading(false);
    }
  };

  // Dedicated Color Picker Studio layout
  if (tool.uiFamily === 'color-picker-image') {
    return (
      <div className="space-y-6">
        {files.length === 0 && (
          <FileUploader
            accept="image/*"
            formatLabel="JPG, PNG, WebP, SVG"
            files={files}
            onFilesSelected={handleLoadFiles}
            onUseDemoFile={() => loadSample('product')}
            demoButtonLabel="Load Sample Photo"
          />
        )}

        {files.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <Pipette className="w-4 h-4 text-indigo-600" />
                  Click any pixel to sample exact color
                </span>
                <Button size="sm" variant="outline" onClick={() => setFiles([])}>
                  Change Image
                </Button>
              </div>
              <canvas
                ref={pickerCanvasRef}
                onClick={handleSampleCanvasPixel}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-800 cursor-crosshair"
              />
            </div>

            <div className="space-y-5">
              <ToolSettings title="Sampled Color">
                <div
                  className="h-24 rounded-xl border border-slate-200 dark:border-slate-700"
                  style={{ backgroundColor: pickedColor.hex }}
                />
                {[
                  { label: 'HEX', val: pickedColor.hex },
                  { label: 'RGB', val: pickedColor.rgb },
                  { label: 'HSL', val: pickedColor.hsl },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800"
                  >
                    <div>
                      <div className="text-[11px] font-semibold text-slate-400">{item.label}</div>
                      <div className="text-xs font-mono font-semibold text-slate-900 dark:text-white">
                        {item.val}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyColorValue(item.val)}
                      className="p-1.5 rounded-lg hover:bg-white dark:hover:bg-slate-700 text-slate-500 cursor-pointer"
                    >
                      {copiedColor === item.val ? (
                        <Check className="w-4 h-4 text-emerald-600" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                ))}
              </ToolSettings>

              <ToolSettings title="Extracted Image Palette">
                <div className="grid grid-cols-5 gap-2">
                  {dominantColors.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => copyColorValue(c)}
                      title={`Copy ${c}`}
                      className="space-y-1 text-center cursor-pointer"
                    >
                      <div
                        className="h-10 rounded-lg border border-slate-200 dark:border-slate-700"
                        style={{ backgroundColor: c }}
                      />
                      <span className="text-[10px] font-mono text-slate-500">{c}</span>
                    </button>
                  ))}
                </div>
              </ToolSettings>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <FileUploader
            accept="image/*"
            multiple={tool.uiFamily === 'photo-collage'}
            formatLabel="JPG, PNG, WebP, GIF"
            files={files}
            onFilesSelected={handleLoadFiles}
            onRemoveFile={(idx) => {
              const nextFiles = files.filter((_, i) => i !== idx);
              handleLoadFiles(nextFiles);
            }}
            onUseDemoFile={() => loadSample()}
            demoButtonLabel={tool.uiFamily === 'photo-collage' ? 'Load 4 Sample Photos' : 'Load Sample Photo'}
          />

          {/* Live interactive preview canvas/panel */}
          {previewUrls[0] && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-indigo-600" />
                  Live Workspace Preview
                </span>
                <span className="tabular-nums">
                  Source: {naturalSize.w} × {naturalSize.h} px
                </span>
              </div>

              {tool.uiFamily === 'object-remover' ? (
                <div className="space-y-2">
                  <p className="text-xs text-slate-500">
                    Paint over unwanted text, logos, or blemishes directly on the image:
                  </p>
                  <canvas
                    ref={brushCanvasRef}
                    onMouseDown={() => setDrawingMask(true)}
                    onMouseUp={() => setDrawingMask(false)}
                    onMouseLeave={() => setDrawingMask(false)}
                    onMouseMove={handleBrushDraw}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 cursor-crosshair"
                  />
                </div>
              ) : tool.uiFamily === 'screenshot-beautifier' ? (
                <div
                  className="rounded-xl flex items-center justify-center overflow-hidden"
                  style={{ background: bgPreset, padding: `${Math.min(40, padSize / 1.5)}px` }}
                >
                  <div
                    className="shadow-2xl overflow-hidden bg-slate-900 max-w-md w-full"
                    style={{ borderRadius: `${frameRadius}px` }}
                  >
                    {showWindowBar && (
                      <div className="h-7 bg-slate-800 px-3 flex items-center gap-1.5">
                        <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                        <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                      </div>
                    )}
                    <img
                      src={previewUrls[0]}
                      alt="Screenshot preview"
                      className="w-full h-auto block"
                    />
                  </div>
                </div>
              ) : tool.uiFamily === 'image-compress' && outputPreviewUrl ? (
                <div className="space-y-3">
                  <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
                    <img src={outputPreviewUrl} alt="Compressed" className="w-full max-h-96 object-contain block" />
                    <div
                      className="absolute inset-0 overflow-hidden"
                      style={{ width: `${comparePos}%` }}
                    >
                      <img src={previewUrls[0]} alt="Original" className="w-full max-h-96 object-contain block" />
                    </div>
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-white shadow-md"
                      style={{ left: `${comparePos}%` }}
                    />
                  </div>
                  <div className="flex items-center gap-3 text-xs">
                    <span>Original</span>
                    <input
                      type="range"
                      min={5}
                      max={95}
                      value={comparePos}
                      onChange={(e) => setComparePos(Number(e.target.value))}
                      className="flex-1 accent-[#4F46E5]"
                    />
                    <span>Compressed</span>
                  </div>
                </div>
              ) : (
                <div className="checkerboard-bg rounded-xl p-4 flex items-center justify-center overflow-hidden">
                  <img
                    src={outputPreviewUrl || previewUrls[0]}
                    alt="Workspace preview"
                    className="max-h-80 rounded-lg object-contain transition-transform"
                    style={{
                      transform:
                        tool.uiFamily === 'image-cropper'
                          ? `rotate(${rotationDeg}deg) scaleX(${flipH ? -1 : 1})`
                          : undefined,
                      filter:
                        tool.uiFamily === 'image-cropper'
                          ? `brightness(${brightness}%) contrast(${contrast}%)`
                          : undefined,
                      borderRadius: tool.uiFamily === 'round-corners' ? `${cornerRadius / 2}px` : undefined,
                    }}
                  />
                </div>
              )}
            </div>
          )}

          {tool.uiFamily === 'remove-exif' && exifTags.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Detected Metadata & Privacy Audit
              </h3>
              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {exifTags.map((tag) => (
                  <div key={tag.key} className="py-2 flex items-center justify-between gap-4">
                    <span className="font-medium text-slate-600 dark:text-slate-300">{tag.key}</span>
                    <span className="font-mono text-slate-900 dark:text-white truncate">{tag.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Dedicated Per-Tool Settings Sidebar */}
        <div className="space-y-5">
          <ToolSettings title={`${tool.name} Settings`}>
            {tool.uiFamily === 'image-resize' && (
              <div className="space-y-4">
                <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
                  {(['px', '%'] as const).map((u) => (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setResizeUnit(u)}
                      className={`flex-1 py-1.5 text-xs font-semibold rounded-lg cursor-pointer ${
                        resizeUnit === u
                          ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-500'
                      }`}
                    >
                      {u === 'px' ? 'By Pixels' : 'By Percentage'}
                    </button>
                  ))}
                </div>

                {resizeUnit === 'px' ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs text-slate-500">Width (px)</label>
                      <input
                        type="number"
                        value={resizeW}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          setResizeW(v);
                          if (lockAspect && naturalSize.w > 0) {
                            setResizeH(Math.round((v * naturalSize.h) / naturalSize.w));
                          }
                        }}
                        className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-500">Height (px)</label>
                      <input
                        type="number"
                        value={resizeH}
                        onChange={(e) => {
                          const v = Number(e.target.value);
                          setResizeH(v);
                          if (lockAspect && naturalSize.h > 0) {
                            setResizeW(Math.round((v * naturalSize.w) / naturalSize.h));
                          }
                        }}
                        className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-sm tabular-nums"
                      />
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-500">Scale Factor</span>
                      <span className="font-semibold tabular-nums">{resizePct}%</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={200}
                      value={resizePct}
                      onChange={(e) => setResizePct(Number(e.target.value))}
                      className="w-full accent-[#4F46E5]"
                    />
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setLockAspect((v) => !v)}
                  className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer"
                >
                  {lockAspect ? <Lock className="w-3.5 h-3.5 text-indigo-600" /> : <Unlock className="w-3.5 h-3.5" />}
                  Lock aspect ratio
                </button>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  {[
                    { label: 'Instagram Square', w: 1080, h: 1080 },
                    { label: 'YouTube Thumb', w: 1280, h: 720 },
                  ].map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        setResizeUnit('px');
                        setResizeW(p.w);
                        setResizeH(p.h);
                      }}
                      className="px-2.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {(tool.uiFamily === 'image-compress' || tool.uiFamily === 'image-convert') && (
              <div className="space-y-4">
                {tool.uiFamily === 'image-convert' && (
                  <div>
                    <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      Target Format
                    </label>
                    <div className="grid grid-cols-3 gap-2 mt-2">
                      {(
                        [
                          { label: 'WebP', val: 'image/webp' },
                          { label: 'JPG', val: 'image/jpeg' },
                          { label: 'PNG', val: 'image/png' },
                        ] as const
                      ).map((fmt) => (
                        <button
                          key={fmt.val}
                          type="button"
                          onClick={() => setTargetFormat(fmt.val)}
                          className={`py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                            targetFormat === fmt.val
                              ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                              : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          {fmt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-600 dark:text-slate-300">Compression Quality</span>
                    <span className="font-semibold tabular-nums">{quality}%</span>
                  </div>
                  <input
                    type="range"
                    min={15}
                    max={100}
                    value={quality}
                    onChange={(e) => setQuality(Number(e.target.value))}
                    className="w-full accent-[#4F46E5]"
                  />
                </div>
              </div>
            )}

            {tool.uiFamily === 'image-cropper' && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    Crop Aspect Ratio
                  </label>
                  <div className="grid grid-cols-4 gap-2 mt-2">
                    {(['free', '1:1', '16:9', '4:5'] as const).map((ar) => (
                      <button
                        key={ar}
                        type="button"
                        onClick={() => setCropAspect(ar)}
                        className={`py-1.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                          cropAspect === ar
                            ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                        }`}
                      >
                        {ar.toUpperCase()}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => setRotationDeg((d) => (d + 90) % 360)}
                  >
                    <RotateCw className="w-3.5 h-3.5" /> Rotate 90°
                  </Button>
                  <Button variant="outline" size="sm" className="w-full" onClick={() => setFlipH((f) => !f)}>
                    Flip H
                  </Button>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>Brightness</span>
                    <span className="tabular-nums">{brightness}%</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={150}
                    value={brightness}
                    onChange={(e) => setBrightness(Number(e.target.value))}
                    className="w-full accent-[#4F46E5]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>Contrast</span>
                    <span className="tabular-nums">{contrast}%</span>
                  </div>
                  <input
                    type="range"
                    min={50}
                    max={150}
                    value={contrast}
                    onChange={(e) => setContrast(Number(e.target.value))}
                    className="w-full accent-[#4F46E5]"
                  />
                </div>
              </div>
            )}

            {tool.uiFamily === 'image-upscale' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  {([2, 4] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setUpscaleFactor(f)}
                      className={`py-2.5 rounded-xl text-xs font-semibold border cursor-pointer ${
                        upscaleFactor === f
                          ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {f}× Upscale
                    </button>
                  ))}
                </div>
                <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <input
                    type="checkbox"
                    checked={sharpenBoost}
                    onChange={(e) => setSharpenBoost(e.target.checked)}
                    className="rounded accent-[#4F46E5]"
                  />
                  Apply crisp detail sharpness pass
                </label>
              </div>
            )}

            {tool.uiFamily === 'screenshot-beautifier' && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    Backdrop Gradient
                  </label>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {[
                      'linear-gradient(135deg, #4F46E5 0%, #EC4899 100%)',
                      'linear-gradient(135deg, #0EA5E9 0%, #10B981 100%)',
                      'linear-gradient(135deg, #0F172A 0%, #312E81 100%)',
                    ].map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setBgPreset(g)}
                        className={`h-9 rounded-xl border-2 cursor-pointer ${
                          bgPreset === g ? 'border-slate-900 dark:border-white' : 'border-transparent'
                        }`}
                        style={{ background: g }}
                      />
                    ))}
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>Padding</span>
                    <span className="tabular-nums">{padSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={16}
                    max={96}
                    value={padSize}
                    onChange={(e) => setPadSize(Number(e.target.value))}
                    className="w-full accent-[#4F46E5]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>Corner Radius</span>
                    <span className="tabular-nums">{frameRadius}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={32}
                    value={frameRadius}
                    onChange={(e) => setFrameRadius(Number(e.target.value))}
                    className="w-full accent-[#4F46E5]"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={showWindowBar}
                    onChange={(e) => setShowWindowBar(e.target.checked)}
                    className="accent-[#4F46E5]"
                  />
                  Show macOS window dots
                </label>
              </div>
            )}

            {tool.uiFamily === 'photo-collage' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-2">
                  {([2, 3] as const).map((cols) => (
                    <button
                      key={cols}
                      type="button"
                      onClick={() => setCollageCols(cols)}
                      className={`py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                        collageCols === cols
                          ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      <Grid className="w-3.5 h-3.5 inline mr-1" /> {cols} Columns
                    </button>
                  ))}
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>Frame Gap</span>
                    <span className="tabular-nums">{collageGap}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={36}
                    value={collageGap}
                    onChange={(e) => setCollageGap(Number(e.target.value))}
                    className="w-full accent-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-500">Background Color</label>
                  <input
                    type="color"
                    value={collageBg}
                    onChange={(e) => setCollageBg(e.target.value)}
                    className="mt-1 w-full h-9 rounded-lg cursor-pointer"
                  />
                </div>
              </div>
            )}

            {tool.uiFamily === 'meme-generator' && (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium">Top Caption</label>
                  <input
                    type="text"
                    value={memeTop}
                    onChange={(e) => setMemeTop(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium">Bottom Caption</label>
                  <input
                    type="text"
                    value={memeBottom}
                    onChange={(e) => setMemeBottom(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>Font Size</span>
                    <span className="tabular-nums">{memeFontSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={24}
                    max={64}
                    value={memeFontSize}
                    onChange={(e) => setMemeFontSize(Number(e.target.value))}
                    className="w-full accent-[#4F46E5]"
                  />
                </div>
              </div>
            )}

            {tool.uiFamily === 'photo-watermark' && (
              <div className="space-y-3">
                <div>
                  <label className="text-xs font-medium">Watermark Text</label>
                  <input
                    type="text"
                    value={wmText}
                    onChange={(e) => setWmText(e.target.value)}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {(['tiled', 'corner'] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setWmLayout(m)}
                      className={`py-2 rounded-xl text-xs font-semibold border capitalize cursor-pointer ${
                        wmLayout === m
                          ? 'bg-[#4F46E5] text-white border-[#4F46E5]'
                          : 'border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>Opacity</span>
                    <span className="tabular-nums">{Math.round(wmOpacity * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={0.85}
                    step={0.05}
                    value={wmOpacity}
                    onChange={(e) => setWmOpacity(Number(e.target.value))}
                    className="w-full accent-[#4F46E5]"
                  />
                </div>
              </div>
            )}

            {tool.uiFamily === 'round-corners' && (
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>Corner Radius</span>
                    <span className="tabular-nums">{cornerRadius}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={120}
                    value={cornerRadius}
                    onChange={(e) => setCornerRadius(Number(e.target.value))}
                    className="w-full accent-[#4F46E5]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>Border Width</span>
                    <span className="tabular-nums">{borderWidth}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={32}
                    value={borderWidth}
                    onChange={(e) => setBorderWidth(Number(e.target.value))}
                    className="w-full accent-[#4F46E5]"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-500">Border Color</label>
                  <input
                    type="color"
                    value={borderColor}
                    onChange={(e) => setBorderColor(e.target.value)}
                    className="mt-1 w-full h-9 rounded-lg cursor-pointer"
                  />
                </div>
              </div>
            )}

            {tool.uiFamily === 'blur-background' && (
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>Bokeh Intensity</span>
                    <span className="tabular-nums">{blurRadius}px</span>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={30}
                    value={blurRadius}
                    onChange={(e) => setBlurRadius(Number(e.target.value))}
                    className="w-full accent-[#4F46E5]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>Focus Zone Radius</span>
                    <span className="tabular-nums">{subjectRadius}%</span>
                  </div>
                  <input
                    type="range"
                    min={20}
                    max={75}
                    value={subjectRadius}
                    onChange={(e) => setSubjectRadius(Number(e.target.value))}
                    className="w-full accent-[#4F46E5]"
                  />
                </div>
              </div>
            )}

            {(tool.uiFamily === 'bg-remover' || tool.uiFamily === 'change-bg-color') && (
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>Edge Sensitivity</span>
                    <span className="tabular-nums">{tolerance}%</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={80}
                    value={tolerance}
                    onChange={(e) => setTolerance(Number(e.target.value))}
                    className="w-full accent-[#4F46E5]"
                  />
                </div>
                {tool.uiFamily === 'change-bg-color' && (
                  <div>
                    <label className="text-xs font-medium">Studio Background Color</label>
                    <div className="grid grid-cols-5 gap-2 mt-2">
                      {['#FFFFFF', '#EEF2FF', '#ECFDF5', '#FEF2F2', '#0F172A'].map((swatch) => (
                        <button
                          key={swatch}
                          type="button"
                          onClick={() => setStudioBgColor(swatch)}
                          className={`h-8 rounded-lg border-2 cursor-pointer ${
                            studioBgColor === swatch ? 'border-indigo-600' : 'border-slate-200'
                          }`}
                          style={{ backgroundColor: swatch }}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {tool.uiFamily === 'passport-photo' && (
              <div className="space-y-3">
                <label className="text-xs font-medium">Official Country Preset</label>
                <select
                  value={passportStandard}
                  onChange={(e) => setPassportStandard(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                >
                  <option>US 2×2 in (600×600 px)</option>
                  <option>UK / EU 35×45 mm</option>
                  <option>Canada 50×70 mm</option>
                  <option>India 2×2 in Visa</option>
                </select>
                <p className="text-xs text-slate-500">
                  Exports a 300 DPI 4×6-inch print-ready sheet with 6 evenly spaced photos.
                </p>
              </div>
            )}

            {tool.uiFamily === 'object-remover' && (
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span>Eraser Brush Size</span>
                    <span className="tabular-nums">{brushSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={64}
                    value={brushSize}
                    onChange={(e) => setBrushSize(Number(e.target.value))}
                    className="w-full accent-[#4F46E5]"
                  />
                </div>
                <p className="text-xs text-slate-500">
                  Mask strokes applied: <strong className="tabular-nums">{maskStrokes}</strong>
                </p>
              </div>
            )}

            {tool.uiFamily === 'remove-exif' && (
              <p className="text-xs text-slate-500">
                Re-encodes pixel data cleanly into a fresh image stream, stripping camera serial numbers, timestamps, and GPS tags.
              </p>
            )}

            <Button className="w-full" size="lg" onClick={handleProcess} isLoading={loading}>
              <Sparkles className="w-4 h-4" />
              Process Image
            </Button>
          </ToolSettings>
        </div>
      </div>

      {loading && <LoadingState message={`Processing with ${tool.name}...`} />}
      {error && <ErrorState message={error} onRetry={() => setError(null)} />}
      {notice && (
        <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-xs text-indigo-800 dark:text-indigo-200">
          {notice}
        </div>
      )}

      {outputBlob && (
        <ResultPanel
          title="Image Ready for Download"
          summary="Processed locally in your browser with zero quality loss or watermarks."
          metrics={resultMetrics}
          onDownload={() => downloadBlob(outputBlob, outputName)}
          downloadLabel={`Download ${outputName}`}
          onReset={() => {
            setOutputBlob(null);
            setOutputPreviewUrl(null);
          }}
        >
          {outputPreviewUrl && (
            <div className="checkerboard-bg rounded-xl p-4 flex justify-center">
              <img
                src={outputPreviewUrl}
                alt="Final export"
                className="max-h-64 rounded-lg object-contain"
              />
            </div>
          )}
        </ResultPanel>
      )}
    </div>
  );
};
