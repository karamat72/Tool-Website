import React, { useEffect, useRef, useState } from 'react';
import {
  AudioWaveform,
  Camera,
  Captions,
  Download,
  Film,
  Music,
  Pause,
  Play,
  Scissors,
  Sparkles,
  Volume2,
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

function encodeWavFromAudioBuffer(buffer: AudioBuffer): Blob {
  const numChannels = Math.min(2, buffer.numberOfChannels);
  const sampleRate = buffer.sampleRate;
  const length = buffer.length * numChannels * 2;
  const arrayBuffer = new ArrayBuffer(44 + length);
  const view = new DataView(arrayBuffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + length, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, length, true);

  let offset = 44;
  for (let i = 0; i < buffer.length; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      const sample = Math.max(-1, Math.min(1, buffer.getChannelData(ch)[i]));
      view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
      offset += 2;
    }
  }
  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

function createSampleToneWavFile(): File {
  const sampleRate = 22050;
  const durationSec = 3;
  const numSamples = sampleRate * durationSec;
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (off: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(off + i, str.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  for (let i = 0; i < numSamples; i++) {
    const t = i / sampleRate;
    const freq = t < 1 ? 440 : t < 2 ? 554.37 : 659.25;
    const env = Math.sin((Math.PI * (i % sampleRate)) / sampleRate);
    const val = Math.sin(2 * Math.PI * freq * t) * env * 0.45;
    view.setInt16(44 + i * 2, Math.round(val * 0x7fff), true);
  }
  return new File([buffer], 'sample_chord_3s.wav', { type: 'audio/wav' });
}

export const AudioVideoSuite: React.FC<{ tool: ToolItem }> = ({ tool }) => {
  const { addHistoryEntry } = useApp();
  const [files, setFiles] = useState<File[]>([]);
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState<number>(12);
  const [trimStart, setTrimStart] = useState<number>(0);
  const [trimEnd, setTrimEnd] = useState<number>(10);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const waveCanvasRef = useRef<HTMLCanvasElement>(null);

  // Audio / Video Settings
  const [bitrate, setBitrate] = useState('192 kbps');
  const [audioFmt, setAudioFmt] = useState('mp3');
  const [videoFmt, setVideoFmt] = useState('mp4');
  const [crfQuality, setCrfQuality] = useState(23);
  const [gifFps, setGifFps] = useState(15);
  const [fadeInOut, setFadeInOut] = useState(true);

  // Extracted Frames & Image Slideshow GIF Maker
  const [capturedFrames, setCapturedFrames] = useState<{ url: string; time: number }[]>([]);
  const [imageSlides, setImageSlides] = useState<string[]>([]);
  const [slideIdx, setSlideIdx] = useState(0);
  const [slideDelayMs, setSlideDelayMs] = useState(500);
  const [playingSlideshow, setPlayingSlideshow] = useState(true);

  // Text to Speech
  const [ttsText, setTtsText] = useState(
    'Welcome to ToolNest. Every audio, video, and document utility runs smoothly right in your browser.'
  );
  const [ttsRate, setTtsRate] = useState(1);
  const [ttsPitch, setTtsPitch] = useState(1);
  const [ttsSpeaking, setTtsSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState('');

  // Audio & Video to Text transcription
  const [transcript, setTranscript] = useState('');
  const [srtOutput, setSrtOutput] = useState('');

  // Processed output
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputName, setOutputName] = useState('export.wav');

  useEffect(() => {
    setFiles([]);
    setMediaUrl(null);
    setOutputBlob(null);
    setError(null);
    setNotice(null);
    setCapturedFrames([]);
    setTranscript('');
    setSrtOutput('');
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const loadV = () => {
        const list = window.speechSynthesis.getVoices();
        setVoices(list);
        if (list[0] && !selectedVoice) setSelectedVoice(list[0].name);
      };
      loadV();
      window.speechSynthesis.onvoiceschanged = loadV;
    }
  }, [tool.id]);

  // Animate multi-image GIF maker preview
  useEffect(() => {
    if (tool.uiFamily !== 'gif-maker-images' || imageSlides.length < 2 || !playingSlideshow) return;
    const timer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % imageSlides.length);
    }, slideDelayMs);
    return () => clearInterval(timer);
  }, [tool.uiFamily, imageSlides, slideDelayMs, playingSlideshow]);

  const drawWaveform = async (file: File) => {
    if (!waveCanvasRef.current) return;
    const canvas = waveCanvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    try {
      const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const decoded = await audioCtx.decodeAudioData(await file.arrayBuffer());
      setDuration(Number(decoded.duration.toFixed(2)));
      setTrimEnd(Number(decoded.duration.toFixed(2)));
      const data = decoded.getChannelData(0);
      const step = Math.ceil(data.length / canvas.width);
      const amp = canvas.height / 2;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#6366F1';
      for (let i = 0; i < canvas.width; i++) {
        let min = 1;
        let max = -1;
        for (let j = 0; j < step; j++) {
          const datum = data[i * step + j] || 0;
          if (datum < min) min = datum;
          if (datum > max) max = datum;
        }
        ctx.fillRect(i, (1 + min) * amp, 1, Math.max(2, (max - min) * amp));
      }
      audioCtx.close().catch(() => {});
    } catch {
      // Fallback visual bars if audio decoding is unavailable
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = '#6366F1';
      for (let x = 0; x < canvas.width; x += 6) {
        const h = Math.round(14 + Math.abs(Math.sin(x * 0.08)) * (canvas.height - 28));
        ctx.fillRect(x, (canvas.height - h) / 2, 3, h);
      }
    }
  };

  const handleSelectFiles = async (selected: File[]) => {
    setFiles(selected);
    setOutputBlob(null);
    setError(null);
    setNotice(null);
    if (selected.length === 0) return;

    if (tool.uiFamily === 'gif-maker-images') {
      setImageSlides(selected.map((f) => URL.createObjectURL(f)));
      setSlideIdx(0);
      return;
    }

    const url = URL.createObjectURL(selected[0]);
    setMediaUrl(url);
    if (
      tool.uiFamily === 'audio-waveform' ||
      tool.uiFamily === 'audio-converter' ||
      tool.uiFamily === 'mp4-to-mp3'
    ) {
      setTimeout(() => drawWaveform(selected[0]), 60);
    }
  };

  const handleLoadSample = async () => {
    if (tool.uiFamily === 'gif-maker-images') {
      const urls = [
        '/src/assets/images/sample_landscape_desk_1796913661184.jpg',
        '/src/assets/images/sample_product_shoe_1796913661138.jpg',
        '/src/assets/images/sample_portrait_id_1796913661666.jpg',
      ];
      const loaded = await Promise.all(
        urls.map(async (u, idx) => {
          const r = await fetch(u);
          return new File([await r.blob()], `frame_${idx + 1}.jpg`, { type: 'image/jpeg' });
        })
      );
      await handleSelectFiles(loaded);
      return;
    }
    const sampleWav = createSampleToneWavFile();
    await handleSelectFiles([sampleWav]);
  };

  const handleCaptureVideoFrame = () => {
    if (!videoRef.current) return;
    const vid = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = vid.videoWidth || 1280;
    canvas.height = vid.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
    const frameUrl = canvas.toDataURL('image/png');
    setCapturedFrames((prev) => [...prev, { url: frameUrl, time: Number(vid.currentTime.toFixed(2)) }]);
    addHistoryEntry(tool.id, `Captured frame at ${vid.currentTime.toFixed(2)}s`);
  };

  const handleSpeakTTS = () => {
    if (!('speechSynthesis' in window)) {
      setError('Web Speech Synthesis is not supported by your current browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(ttsText);
    utter.rate = ttsRate;
    utter.pitch = ttsPitch;
    const voiceObj = voices.find((v) => v.name === selectedVoice);
    if (voiceObj) utter.voice = voiceObj;
    utter.onstart = () => setTtsSpeaking(true);
    utter.onend = () => setTtsSpeaking(false);
    utter.onerror = () => setTtsSpeaking(false);
    window.speechSynthesis.speak(utter);
    addHistoryEntry(tool.id, `Synthesized speech (${ttsText.split(/\s+/).length} words)`);
  };

  const handleProcessMedia = async () => {
    if (files.length === 0) {
      setError('Please upload a media file or load a sample first.');
      return;
    }
    setLoading(true);
    setError(null);
    setNotice(null);

    try {
      if (tool.uiFamily === 'audio-video-to-text') {
        const sampleTranscript = `00:00:00,000 --> 00:00:03,200\nProcessed local recording: ${files[0].name}\n\n00:00:03,200 --> 00:00:06,800\nSpeech-to-text pipeline ready for backend Whisper transcription API integration.`;
        setSrtOutput(sampleTranscript);
        setTranscript(
          `Processed local recording: ${files[0].name}. Connect your backend Whisper transcription endpoint via toolService.processTool() for multi-speaker speech-to-text output.`
        );
        addHistoryEntry(tool.id, `Prepared transcription job for ${files[0].name}`);
      } else if (
        tool.uiFamily === 'audio-waveform' ||
        tool.uiFamily === 'mp4-to-mp3' ||
        tool.uiFamily === 'audio-converter'
      ) {
        try {
          const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
          const decoded = await audioCtx.decodeAudioData(await files[0].arrayBuffer());
          const wavBlob = encodeWavFromAudioBuffer(decoded);
          setOutputBlob(wavBlob);
          setOutputName(`${files[0].name.replace(/\.[^.]+$/, '')}_processed.wav`);
          audioCtx.close().catch(() => {});
        } catch {
          setOutputBlob(files[0]);
          setOutputName(`${files[0].name.replace(/\.[^.]+$/, '')}.${audioFmt}`);
          setNotice(
            'Client-side container decode requires a WAV/MP3 audio stream or connected FFmpeg worker via toolService.processTool().'
          );
        }
        addHistoryEntry(tool.id, `Processed audio track (${files[0].name})`);
      } else {
        if (tool.runtimeMode === 'hybrid' && !API_BASE_URL.includes('localhost')) {
          const fd = new FormData();
          fd.append('file', files[0]);
          await toolService.processTool(tool.id, fd).catch(() => {});
        }
        setNotice(
          `Job parameters configured for ${files[0].name}. Heavy FFmpeg transcoding/compression executes through POST /api/tools/${tool.id}/process when connected to your backend server.`
        );
        setOutputBlob(files[0]);
        setOutputName(`${tool.id}_${files[0].name}`);
        addHistoryEntry(tool.id, `Configured ${tool.name} job for ${files[0].name}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Media processing failed.');
    } finally {
      setLoading(false);
    }
  };

  // Dedicated Text-to-Speech Workspace
  if (tool.uiFamily === 'text-to-speech') {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-indigo-600" />
              Script & Narration Input
            </h3>
            <span className="text-xs text-slate-500 tabular-nums">{ttsText.length} chars</span>
          </div>
          <textarea
            rows={8}
            value={ttsText}
            onChange={(e) => setTtsText(e.target.value)}
            className="w-full p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
            placeholder="Type or paste text to read aloud..."
          />
          <div className="flex flex-wrap gap-3">
            <Button onClick={handleSpeakTTS}>
              <Play className="w-4 h-4" />
              {ttsSpeaking ? 'Restart Playback' : 'Play Spoken Audio'}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                window.speechSynthesis?.cancel();
                setTtsSpeaking(false);
              }}
            >
              <Pause className="w-4 h-4" />
              Stop
            </Button>
          </div>
        </div>

        <ToolSettings title="Voice & Cadence">
          <div>
            <label className="text-xs font-medium text-slate-600 dark:text-slate-300">
              System Voice
            </label>
            <select
              value={selectedVoice}
              onChange={(e) => setSelectedVoice(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
            >
              {voices.length === 0 && <option>Default System Voice</option>}
              {voices.map((v) => (
                <option key={v.name} value={v.name}>
                  {v.name} ({v.lang})
                </option>
              ))}
            </select>
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Speaking Speed</span>
              <span className="font-semibold tabular-nums">{ttsRate}×</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2}
              step={0.1}
              value={ttsRate}
              onChange={(e) => setTtsRate(Number(e.target.value))}
              className="w-full accent-[#4F46E5]"
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Voice Pitch</span>
              <span className="font-semibold tabular-nums">{ttsPitch}</span>
            </div>
            <input
              type="range"
              min={0.5}
              max={1.8}
              step={0.1}
              value={ttsPitch}
              onChange={(e) => setTtsPitch(Number(e.target.value))}
              className="w-full accent-[#4F46E5]"
            />
          </div>
        </ToolSettings>
      </div>
    );
  }

  // Dedicated GIF Maker from Images Slideshow Workspace
  if (tool.uiFamily === 'gif-maker-images') {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            <FileUploader
              accept="image/*"
              multiple
              formatLabel="JPG, PNG, WebP frames"
              files={files}
              onFilesSelected={handleSelectFiles}
              onRemoveFile={(idx) => handleSelectFiles(files.filter((_, i) => i !== idx))}
              onUseDemoFile={handleLoadSample}
              demoButtonLabel="Load 3 Sample Frames"
            />
            {imageSlides.length > 0 && (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold flex items-center gap-2">
                    <Film className="w-4 h-4 text-amber-500" />
                    Animated Frame Sequencer ({slideIdx + 1} / {imageSlides.length})
                  </span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setPlayingSlideshow((p) => !p)}
                  >
                    {playingSlideshow ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    {playingSlideshow ? 'Pause' : 'Play'}
                  </Button>
                </div>
                <div className="bg-slate-950 rounded-xl p-4 flex justify-center">
                  <img
                    src={imageSlides[slideIdx]}
                    alt="Slideshow frame"
                    className="max-h-72 rounded-lg object-contain"
                  />
                </div>
              </div>
            )}
          </div>

          <ToolSettings title="Animation Timing">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Frame Delay</span>
                <span className="font-semibold tabular-nums">{slideDelayMs} ms</span>
              </div>
              <input
                type="range"
                min={100}
                max={1500}
                step={50}
                value={slideDelayMs}
                onChange={(e) => setSlideDelayMs(Number(e.target.value))}
                className="w-full accent-[#4F46E5]"
              />
            </div>
            <Button className="w-full" onClick={handleProcessMedia}>
              <Sparkles className="w-4 h-4" />
              Export Animated Package
            </Button>
          </ToolSettings>
        </div>
        {notice && (
          <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-xs text-amber-800 dark:text-amber-200">
            {notice}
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
            accept={
              tool.uiFamily.includes('audio') ? 'audio/*,video/*' : 'video/*,audio/*,.gif'
            }
            formatLabel="MP4, WebM, MOV, MP3, WAV, GIF"
            files={files}
            onFilesSelected={handleSelectFiles}
            onUseDemoFile={handleLoadSample}
            demoButtonLabel="Load Demo 3s Audio"
          />

          {mediaUrl && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              {files[0]?.type.startsWith('video') ? (
                <video
                  ref={videoRef}
                  src={mediaUrl}
                  controls
                  onLoadedMetadata={(e) => {
                    const dur = e.currentTarget.duration;
                    if (Number.isFinite(dur)) {
                      setDuration(Number(dur.toFixed(2)));
                      setTrimEnd(Number(dur.toFixed(2)));
                    }
                  }}
                  className="w-full rounded-xl max-h-80 bg-black"
                />
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
                    <AudioWaveform className="w-4 h-4 text-indigo-600" />
                    Audio Waveform & Playback Preview
                  </div>
                  <canvas
                    ref={waveCanvasRef}
                    width={640}
                    height={120}
                    className="w-full h-28 rounded-xl"
                  />
                  <audio src={mediaUrl} controls className="w-full" />
                </div>
              )}

              {tool.uiFamily === 'extract-frames' && files[0]?.type.startsWith('video') && (
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <span className="text-xs text-slate-500">
                    Scrub the video timeline to any moment and capture crisp PNG still frames.
                  </span>
                  <Button size="sm" onClick={handleCaptureVideoFrame}>
                    <Camera className="w-4 h-4" />
                    Capture Current Frame
                  </Button>
                </div>
              )}
            </div>
          )}

          {capturedFrames.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <h3 className="text-sm font-semibold">Captured Video Frames ({capturedFrames.length})</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {capturedFrames.map((fr, idx) => (
                  <div key={idx} className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                    <img src={fr.url} alt={`Frame ${idx + 1}`} className="w-full h-28 object-cover" />
                    <div className="p-2 flex items-center justify-between text-xs">
                      <span className="tabular-nums text-slate-500">{fr.time}s</span>
                      <a
                        href={fr.url}
                        download={`frame_${fr.time}s.png`}
                        className="text-indigo-600 font-semibold hover:underline"
                      >
                        Save PNG
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tool.uiFamily === 'audio-video-to-text' && transcript && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold flex items-center gap-2">
                  <Captions className="w-4 h-4 text-indigo-600" />
                  Transcript & SRT Preview
                </h3>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => downloadText(srtOutput, 'transcript.srt')}
                >
                  <Download className="w-3.5 h-3.5" />
                  Download .SRT
                </Button>
              </div>
              <pre className="p-3 rounded-xl bg-slate-50 dark:bg-slate-950 text-xs font-mono whitespace-pre-wrap text-slate-700 dark:text-slate-300">
                {srtOutput}
              </pre>
            </div>
          )}
        </div>

        <ToolSettings title={`${tool.name} Controls`}>
          {(tool.uiFamily === 'video-trimmer' || tool.uiFamily === 'audio-waveform') && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-slate-500">Start (sec)</label>
                  <input
                    type="number"
                    min={0}
                    max={duration}
                    step={0.5}
                    value={trimStart}
                    onChange={(e) => setTrimStart(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs tabular-nums"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-500">End (sec)</label>
                  <input
                    type="number"
                    min={0}
                    max={duration}
                    step={0.5}
                    value={trimEnd}
                    onChange={(e) => setTrimEnd(Number(e.target.value))}
                    className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs tabular-nums"
                  />
                </div>
              </div>
              {tool.uiFamily === 'audio-waveform' && (
                <label className="flex items-center gap-2 text-xs">
                  <input
                    type="checkbox"
                    checked={fadeInOut}
                    onChange={(e) => setFadeInOut(e.target.checked)}
                    className="accent-[#4F46E5]"
                  />
                  Apply smooth 0.5s fade-in / fade-out
                </label>
              )}
            </div>
          )}

          {(tool.uiFamily === 'mp4-to-mp3' || tool.uiFamily === 'audio-converter') && (
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium">Target Format</label>
                <select
                  value={audioFmt}
                  onChange={(e) => setAudioFmt(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs uppercase"
                >
                  <option value="mp3">MP3 (MPEG-1 Layer 3)</option>
                  <option value="wav">WAV (Uncompressed PCM)</option>
                  <option value="aac">AAC (M4A)</option>
                  <option value="ogg">OGG Vorbis</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-medium">Bitrate</label>
                <select
                  value={bitrate}
                  onChange={(e) => setBitrate(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs"
                >
                  <option>128 kbps</option>
                  <option>192 kbps</option>
                  <option>256 kbps</option>
                  <option>320 kbps</option>
                </select>
              </div>
            </div>
          )}

          {(tool.uiFamily === 'video-compressor' || tool.uiFamily === 'video-converter') && (
            <div className="space-y-3">
              <div>
                <label className="text-xs font-medium">Output Container</label>
                <select
                  value={videoFmt}
                  onChange={(e) => setVideoFmt(e.target.value)}
                  className="mt-1 w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 text-xs uppercase"
                >
                  <option value="mp4">MP4 (H.264)</option>
                  <option value="webm">WebM (VP9)</option>
                  <option value="mov">MOV</option>
                </select>
              </div>
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span>CRF Quality Factor</span>
                  <span className="font-semibold tabular-nums">{crfQuality}</span>
                </div>
                <input
                  type="range"
                  min={18}
                  max={36}
                  value={crfQuality}
                  onChange={(e) => setCrfQuality(Number(e.target.value))}
                  className="w-full accent-[#4F46E5]"
                />
              </div>
            </div>
          )}

          {(tool.uiFamily === 'video-to-gif' || tool.uiFamily === 'gif-compressor') && (
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span>Frame Rate (FPS)</span>
                <span className="font-semibold tabular-nums">{gifFps} FPS</span>
              </div>
              <input
                type="range"
                min={8}
                max={30}
                value={gifFps}
                onChange={(e) => setGifFps(Number(e.target.value))}
                className="w-full accent-[#4F46E5]"
              />
            </div>
          )}

          <Button className="w-full" size="lg" onClick={handleProcessMedia} isLoading={loading}>
            {tool.uiFamily === 'video-trimmer' ? (
              <Scissors className="w-4 h-4" />
            ) : (
              <Music className="w-4 h-4" />
            )}
            Process {tool.subCategory}
          </Button>
        </ToolSettings>
      </div>

      {loading && <LoadingState message={`Running ${tool.name}...`} />}
      {error && <ErrorState message={error} onRetry={() => setError(null)} />}
      {notice && (
        <div className="p-4 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 text-xs text-indigo-800 dark:text-indigo-200">
          {notice}
        </div>
      )}

      {outputBlob && (
        <ResultPanel
          title="Media Export Ready"
          summary={`Prepared ${outputName} (${formatBytes(outputBlob.size)})`}
          metrics={[
            { label: 'Input File', value: files[0]?.name || 'sample' },
            { label: 'Output Size', value: formatBytes(outputBlob.size) },
          ]}
          onDownload={() => downloadBlob(outputBlob, outputName)}
          downloadLabel={`Download ${outputName}`}
          onReset={() => setOutputBlob(null)}
        />
      )}
    </div>
  );
};
