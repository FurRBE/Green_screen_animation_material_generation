import type {
  AnimationThemeId,
  AppState,
  AspectId,
  ExportConfig,
  ResolutionPreset,
} from './types';
import { DEVICE_DEFS, deviceAspect, drawDevice } from './devices';
import { COLOR_THEMES } from './themes';

export interface Palette {
  from: string;
  to: string;
  accents: string[];
  glow: string;
}

export function resolvePalette(bg: AppState['background']): Palette {
  const preset =
    COLOR_THEMES.find((t) => t.id === bg.colorTheme) ?? COLOR_THEMES[0];
  return {
    from: bg.customColors ? bg.colorFrom : preset.from,
    to: bg.customColors ? bg.colorTo : preset.to,
    accents: preset.accents,
    glow: preset.glow,
  };
}

export const ASPECT_OPTIONS: {
  id: AspectId;
  label: string;
  presets: ResolutionPreset[];
}[] = [
  {
    id: '16:9',
    label: '16:9 横屏',
    presets: [
      { id: '720p', label: '720P · 1280×720', width: 1280, height: 720 },
      { id: '1080p', label: '1080P · 1920×1080', width: 1920, height: 1080 },
      { id: '4k', label: '4K · 3840×2160', width: 3840, height: 2160 },
    ],
  },
  {
    id: '9:16',
    label: '9:16 竖屏',
    presets: [
      { id: '720p', label: '720P · 720×1280', width: 720, height: 1280 },
      { id: '1080p', label: '1080P · 1080×1920', width: 1080, height: 1920 },
      { id: '4k', label: '4K · 2160×3840', width: 2160, height: 3840 },
    ],
  },
  {
    id: '1:1',
    label: '1:1 方形',
    presets: [
      { id: '1080', label: '1080 × 1080', width: 1080, height: 1080 },
      { id: '2160', label: '2160 × 2160', width: 2160, height: 2160 },
    ],
  },
  {
    id: '4:3',
    label: '4:3 通用',
    presets: [
      { id: '1440p', label: '1440 × 1080', width: 1440, height: 1080 },
      { id: '2880p', label: '2880 × 2160', width: 2880, height: 2160 },
    ],
  },
  {
    id: 'custom',
    label: '自定义',
    presets: [],
  },
];

export function getExportSize(exp: ExportConfig): {
  width: number;
  height: number;
} {
  if (exp.aspect === 'custom') {
    const width = Math.max(64, Math.round(exp.customWidth) || 1920);
    const height = Math.max(64, Math.round(exp.customHeight) || 1080);
    return { width, height };
  }
  const aspect =
    ASPECT_OPTIONS.find((a) => a.id === exp.aspect) ?? ASPECT_OPTIONS[0];
  const preset =
    aspect.presets.find((p) => p.id === exp.presetId) ?? aspect.presets[0];
  return { width: preset.width, height: preset.height };
}

const rnd = (i: number, salt: number): number => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

function hexA(hex: string, alpha: number): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex);
  if (!m) return hex;
  const n = parseInt(m[1], 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

function drawGeometric(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  p: Palette,
  density: number,
) {
  const base = Math.min(w, h);
  const count = Math.round(26 * density);
  for (let i = 0; i < count; i += 1) {
    const phase = rnd(i, 1) * Math.PI * 2;
    const speed = 0.015 + rnd(i, 2) * 0.05;
    const prog = (rnd(i, 3) + t * speed) % 1;
    const y = (1.3 - prog * 1.6) * h;
    const x = rnd(i, 4) * w + Math.sin(t * 0.4 + phase) * w * 0.03;
    const size = (5 + rnd(i, 5) * 24) * (base / 100);
    const alpha = 0.10 + rnd(i, 6) * 0.22;
    const color = p.accents[Math.floor(rnd(i, 7) * p.accents.length)];
    const kind = Math.floor(rnd(i, 8) * 5);
    const rot = t * (0.15 + rnd(i, 9) * 0.35) + phase;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    if (kind === 0) {
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.55, 0, Math.PI * 2);
      ctx.fill();
    } else if (kind === 1) {
      ctx.fillRect(-size * 0.5, -size * 0.5, size, size);
    } else if (kind === 2) {
      ctx.lineWidth = size * 0.14;
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.55, 0, Math.PI * 2);
      ctx.stroke();
    } else if (kind === 3) {
      ctx.lineWidth = size * 0.1;
      ctx.beginPath();
      for (let s = 0; s < 6; s += 1) {
        const a = (Math.PI / 3) * s - Math.PI / 2;
        const px = Math.cos(a) * size * 0.6;
        const py = Math.sin(a) * size * 0.6;
        if (s === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    } else {
      ctx.beginPath();
      const r2 = size * 0.6;
      ctx.moveTo(0, -r2);
      ctx.lineTo(r2 * 0.87, r2 * 0.5);
      ctx.lineTo(-r2 * 0.87, r2 * 0.5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

function drawGlow(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  p: Palette,
  density: number,
) {
  const base = Math.min(w, h);
  const amb = ctx.createRadialGradient(w * 0.2, h * 0.1, 0, w * 0.2, h * 0.1, w * 0.7);
  amb.addColorStop(0, hexA(p.glow, 0.10));
  amb.addColorStop(1, hexA(p.glow, 0));
  ctx.fillStyle = amb;
  ctx.fillRect(0, 0, w, h);
  const count = Math.round(9 * density);
  for (let i = 0; i < count; i += 1) {
    const phase = rnd(i, 10) * Math.PI * 2;
    const pulse = 0.7 + 0.3 * Math.sin(t * (0.10 + rnd(i, 11) * 0.16) + phase);
    const r = (70 + rnd(i, 12) * 170) * (base / 100) * pulse;
    const x = rnd(i, 13) * w + Math.sin(t * 0.16 + phase) * w * 0.045;
    const y = rnd(i, 14) * h + Math.cos(t * 0.12 + phase * 1.3) * h * 0.045;
    const color = p.accents[Math.floor(rnd(i, 15) * p.accents.length)];
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, hexA(color, 0.10 + rnd(i, 16) * 0.12));
    g.addColorStop(1, hexA(color, 0));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawNeon(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  p: Palette,
  density: number,
) {
  const waves = Math.max(2, Math.min(5, Math.round(2 + density * 2)));
  const steps = 72;
  for (let k = 0; k < waves; k += 1) {
    const baseY = h * (0.18 + 0.64 * (k / (waves - 1 || 1)));
    const amp = h * (0.05 + 0.03 * rnd(k, 30));
    const c1 = 1.1 + rnd(k, 31) * 0.8;
    const c2 = 3 + rnd(k, 32);
    const phase = rnd(k, 33) * Math.PI * 2;
    const sp = 0.35 + rnd(k, 34) * 0.4;
    const color = p.accents[k % p.accents.length];
    ctx.beginPath();
    for (let s = 0; s <= steps; s += 1) {
      const px = (s / steps) * w;
      const py =
        baseY +
        Math.sin((px / w) * Math.PI * 2 * c1 + t * sp + phase) * amp +
        Math.sin((px / w) * Math.PI * 2 * c2 + t * sp * 0.6) * amp * 0.55;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.strokeStyle = hexA(color, 0.16);
    ctx.lineWidth = Math.max(1.5, Math.min(w, h) * 0.0022 * (1 + k * 0.4));
    ctx.stroke();
    ctx.strokeStyle = hexA(color, 0.05);
    ctx.lineWidth = Math.max(3, Math.min(w, h) * 0.006 * (1 + k * 0.3));
    ctx.stroke();
  }
}

function drawParticles(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  p: Palette,
  density: number,
) {
  const base = Math.min(w, h);
  const count = Math.round(70 * density);
  for (let i = 0; i < count; i += 1) {
    const prog = (rnd(i, 40) + t * (0.012 + rnd(i, 41) * 0.02)) % 1;
    const y = (1.15 - prog * 1.3) * h;
    const x = rnd(i, 42) * w + Math.sin(t * 0.3 + rnd(i, 43) * Math.PI * 2) * w * 0.02;
    const tw = 0.5 + 0.5 * Math.sin(t * (0.9 + rnd(i, 44) * 1.4) + rnd(i, 45) * Math.PI * 2);
    const r = (0.8 + rnd(i, 46) * 2.1) * (base / 100);
    const color = p.accents[Math.floor(rnd(i, 47) * p.accents.length)];
    ctx.globalAlpha = 0.10 + 0.5 * tw;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawBackgroundTheme(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  theme: AnimationThemeId,
  p: Palette,
  density: number,
) {
  const area = Math.min(1.8, Math.max(0.55, (w * h) / (1920 * 1080)));
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  switch (theme) {
    case 'geometric':
      drawGeometric(ctx, w, h, t, p, density * area);
      break;
    case 'glow':
      drawGlow(ctx, w, h, t, p, density * area);
      break;
    case 'neon':
      drawNeon(ctx, w, h, t, p, density * area);
      break;
    case 'particles':
      drawParticles(ctx, w, h, t, p, density * area);
      break;
  }
  ctx.restore();
}

function drawDeviceShadow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  const cx = x + w / 2;
  const cy = y + h * 0.98;
  const g = ctx.createRadialGradient(cx, cy, h * 0.02, cx, cy, w * 0.62);
  g.addColorStop(0, 'rgba(0,0,0,0.34)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx, cy, w * 0.6, h * 0.1, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function renderFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  time: number,
  state: AppState,
) {
  const { device, layout, background } = state;
  const t = time * background.speed;
  const palette = resolvePalette(background);

  if (background.mode === 'green') {
    ctx.fillStyle = device.screenColor;
    ctx.fillRect(0, 0, width, height);
  } else {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, palette.from);
    grad.addColorStop(1, palette.to);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    drawBackgroundTheme(
      ctx,
      width,
      height,
      t,
      background.theme,
      palette,
      background.density,
    );
  }

  const def = DEVICE_DEFS[device.type];
  const [aw, ah] = deviceAspect(def, device.orientation);
  const fit =
    Math.min((width * 0.82) / aw, (height * 0.82) / ah) *
    (layout.scale / 100);
  const dw = aw * fit;
  const dh = ah * fit;
  const cx = width * (layout.x / 100);
  const cy = height * (layout.y / 100);
  const dx = cx - dw / 2;
  const dy = cy - dh / 2;

  if (background.mode !== 'green' && device.shadow) {
    drawDeviceShadow(ctx, dx, dy, dw, dh);
  }
  drawDevice(ctx, dx, dy, dw, dh, device, palette.accents[0]);
}
