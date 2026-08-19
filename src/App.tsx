import { useEffect, useRef, useState } from 'react';
import type { AppState } from './types';
import { getExportSize, renderFrame } from './renderer';
import { useExporter } from './useExporter';
import { ControlPanel } from './components/ControlPanel';

const DEFAULT_STATE: AppState = {
  device: {
    type: 'phone',
    orientation: 'portrait',
    frameColor: 'black',
    screenMode: 'green',
    screenColor: '#00B140',
    shadow: true,
  },
  layout: { x: 50, y: 50, scale: 100 },
  background: {
    mode: 'animated',
    theme: 'glow',
    colorTheme: 'neon',
    customColors: false,
    colorFrom: '#120f3d',
    colorTo: '#3d2a75',
    speed: 1,
    density: 1,
  },
  exportCfg: {
    aspect: '16:9',
    presetId: '1080p',
    customWidth: 1920,
    customHeight: 1080,
    fps: 30,
    duration: 10,
  },
};

export default function App() {
  const [state, setState] = useState<AppState>(DEFAULT_STATE);
  const [playing, setPlaying] = useState(true);
  const [fps, setFps] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const timeRef = useRef(0);
  const playingRef = useRef(playing);
  const stateRef = useRef(state);
  stateRef.current = state;
  playingRef.current = playing;
  const exporter = useExporter();
  const size = getExportSize(state.exportCfg);
  const { status, ratio, message } = exporter.progress;

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let frames = 0;
    let fpsAt = last;
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (playingRef.current) timeRef.current += dt;
      const stage = stageRef.current;
      const canvas = canvasRef.current;
      if (stage && canvas) {
        const s = stateRef.current;
        const { width, height } = getExportSize(s.exportCfg);
        const rect = stage.getBoundingClientRect();
        const availW = Math.max(160, rect.width - 48);
        const availH = Math.max(120, rect.height - 48);
        const ar = width / height;
        let cw = availW;
        let ch = cw / ar;
        if (ch > availH) {
          ch = availH;
          cw = ch * ar;
        }
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const bw = Math.round(cw * dpr);
        const bh = Math.round(ch * dpr);
        if (canvas.width !== bw || canvas.height !== bh) {
          canvas.width = bw;
          canvas.height = bh;
        }
        canvas.style.width = `${Math.round(cw)}px`;
        canvas.style.height = `${Math.round(ch)}px`;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          renderFrame(ctx, cw, ch, timeRef.current, s);
        }
      }
      frames += 1;
      if (now - fpsAt >= 500) {
        setFps(Math.round((frames * 1000) / (now - fpsAt)));
        frames = 0;
        fpsAt = now;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  const patchDevice = (p: Partial<AppState['device']>) =>
    setState((s) => ({ ...s, device: { ...s.device, ...p } }));
  const patchLayout = (p: Partial<AppState['layout']>) =>
    setState((s) => ({ ...s, layout: { ...s.layout, ...p } }));
  const patchBackground = (p: Partial<AppState['background']>) =>
    setState((s) => ({ ...s, background: { ...s.background, ...p } }));
  const patchExport = (p: Partial<AppState['exportCfg']>) =>
    setState((s) => ({ ...s, exportCfg: { ...s.exportCfg, ...p } }));

  return (
    <div className="app">
      <header className="app-header">
        <div className="brand">
          <span className="brand-mark">🎬</span>
          <div>
            <h1 className="brand-title">绿幕素材工坊</h1>
            <p className="brand-sub">手机 / 平板 / 电脑 · 动画背景绿幕素材生成器</p>
          </div>
        </div>
        <div className="header-right">
          {status === 'recording' && (
            <span className="chip recording">
              导出中 {Math.round(ratio * 100)}%
            </span>
          )}
          {status === 'error' && <span className="chip error">导出失败</span>}
        </div>
      </header>

      <div className="app-main">
        <main className="preview-zone">
          <div className="preview-stage" ref={stageRef}>
            <canvas ref={canvasRef} />
          </div>
          <div className="preview-bar">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setPlaying((p) => !p)}
              title={playing ? '暂停动画' : '播放动画'}
            >
              {playing ? '⏸' : '▶'}
            </button>
            <span className="mono">t = {timeRef.current.toFixed(1)}s</span>
            <span className="mono">渲染 {fps} fps</span>
            <span className="mono">{size.width} × {size.height}</span>
            <span className="mono dim">
              {state.exportCfg.aspect === 'custom'
                ? '自定义比例'
                : `${state.exportCfg.aspect} · ${state.exportCfg.fps}fps`}
            </span>
            <span className="mono dim">
              {state.background.mode === 'green'
                ? '全屏绿幕'
                : '动画背景 · 屏幕绿幕'}
            </span>
          </div>
        </main>

        <ControlPanel
          state={state}
          onDevice={patchDevice}
          onLayout={patchLayout}
          onBackground={patchBackground}
          onExport={patchExport}
          exportStatus={status}
          exportRatio={ratio}
          exportMessage={message}
          onExportVideo={() => exporter.start(state)}
          onExportPNG={() => exporter.exportPNG(state, timeRef.current)}
          onCancelExport={exporter.cancel}
        />
      </div>
    </div>
  );
}
