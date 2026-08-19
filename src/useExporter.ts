import { useCallback, useRef, useState } from 'react';
import type { AppState } from './types';
import { getExportSize, renderFrame } from './renderer';

export type ExportStatus = 'idle' | 'recording' | 'error';

export interface ExportProgress {
  status: ExportStatus;
  ratio: number;
  message: string;
}

function pickMime(): string | null {
  if (typeof MediaRecorder === 'undefined') return null;
  const candidates = [
    'video/webm;codecs=vp9',
    'video/webm;codecs=vp8',
    'video/webm',
    'video/mp4',
  ];
  for (const c of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(c)) return c;
    } catch {
      // ignore
    }
  }
  return null;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function useExporter() {
  const [progress, setProgress] = useState<ExportProgress>({
    status: 'idle',
    ratio: 0,
    message: '',
  });
  const recRef = useRef<MediaRecorder | null>(null);
  const rafRef = useRef(0);
  const cancelRef = useRef(false);
  const stateRef = useRef<AppState | null>(null);

  const start = useCallback((state: AppState) => {
    if (recRef.current) return;
    const { width, height } = getExportSize(state.exportCfg);
    if (width > 7680 || height > 7680) {
      setProgress({
        status: 'error',
        ratio: 0,
        message: '分辨率过大，单边请勿超过 7680px',
      });
      return;
    }
    const mime = pickMime();
    if (!mime) {
      setProgress({
        status: 'error',
        ratio: 0,
        message: '当前浏览器不支持视频录制，请使用 Chrome / Edge',
      });
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setProgress({ status: 'error', ratio: 0, message: '无法创建画布上下文' });
      return;
    }
    let stream: MediaStream;
    try {
      stream = canvas.captureStream(state.exportCfg.fps);
    } catch {
      setProgress({
        status: 'error',
        ratio: 0,
        message: '当前浏览器不支持画布录制',
      });
      return;
    }
    const fps = state.exportCfg.fps;
    const bitrate = Math.round(
      Math.min(60_000_000, Math.max(2_500_000, width * height * fps * 0.1)),
    );
    let recorder: MediaRecorder;
    try {
      recorder = new MediaRecorder(stream, {
        mimeType: mime,
        videoBitsPerSecond: bitrate,
      });
    } catch {
      setProgress({
        status: 'error',
        ratio: 0,
        message: '无法初始化录制器，请更换浏览器重试',
      });
      return;
    }
    const chunks: Blob[] = [];
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };
    recorder.onstop = () => {
      cancelAnimationFrame(rafRef.current);
      stream.getTracks().forEach((tr) => tr.stop());
      recRef.current = null;
      if (!cancelRef.current) {
        const ext = mime.includes('mp4') ? 'mp4' : 'webm';
        const blob = new Blob(chunks, { type: mime });
        triggerDownload(blob, `greenscreen_${width}x${height}.${ext}`);
        setProgress({
          status: 'idle',
          ratio: 1,
          message: `导出完成：${width}×${height}（${ext.toUpperCase()}）`,
        });
      } else {
        cancelRef.current = false;
        setProgress({ status: 'idle', ratio: 0, message: '已取消导出' });
      }
    };
    recorder.onerror = () => {
      cancelAnimationFrame(rafRef.current);
      stream.getTracks().forEach((tr) => tr.stop());
      recRef.current = null;
      setProgress({ status: 'error', ratio: 0, message: '录制过程中出现错误' });
    };
    recRef.current = recorder;
    stateRef.current = state;
    cancelRef.current = false;
    const duration = state.exportCfg.duration;
    const startAt = performance.now();
    const tick = (now: number) => {
      if (recRef.current !== recorder) return;
      const t = (now - startAt) / 1000;
      renderFrame(ctx, width, height, t, stateRef.current ?? state);
      const ratio = Math.min(1, t / duration);
      setProgress({
        status: 'recording',
        ratio,
        message: `正在导出 ${Math.floor(t)}/${duration}s · ${width}×${height}`,
      });
      if (t >= duration) {
        recorder.stop();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    recorder.start(500);
    rafRef.current = requestAnimationFrame(tick);
    setProgress({ status: 'recording', ratio: 0, message: '正在导出 0s…' });
  }, []);

  const cancel = useCallback(() => {
    if (recRef.current) {
      cancelRef.current = true;
      recRef.current.stop();
    }
  }, []);

  const exportPNG = useCallback((state: AppState, time: number) => {
    const { width, height } = getExportSize(state.exportCfg);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderFrame(ctx, width, height, time, state);
    canvas.toBlob((blob) => {
      if (blob) triggerDownload(blob, `greenscreen_frame_${width}x${height}.png`);
    }, 'image/png');
  }, []);

  return { progress, start, cancel, exportPNG };
}
