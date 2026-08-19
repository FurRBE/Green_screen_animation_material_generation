import type {
  DeviceConfig,
  DeviceType,
  FrameColorId,
  Orientation,
} from './types';

export interface FrameStyle {
  bodyTop: string;
  bodyBottom: string;
  edge: string;
  button: string;
  deckTop: string;
  deckBottom: string;
}

export const FRAME_STYLES: Record<FrameColorId, FrameStyle> = {
  black: {
    bodyTop: '#333b49',
    bodyBottom: '#0a0d13',
    edge: '#8e99a9',
    button: '#1a2029',
    deckTop: '#3d4554',
    deckBottom: '#10141c',
  },
  white: {
    bodyTop: '#ffffff',
    bodyBottom: '#c9cfd8',
    edge: '#ffffff',
    button: '#b8bec8',
    deckTop: '#f6f7f9',
    deckBottom: '#c2c8d1',
  },
  silver: {
    bodyTop: '#eef0f4',
    bodyBottom: '#99a1ac',
    edge: '#ffffff',
    button: '#8a939f',
    deckTop: '#dfe3e8',
    deckBottom: '#8d959f',
  },
  gold: {
    bodyTop: '#f8e4b5',
    bodyBottom: '#b1842b',
    edge: '#ffe9bd',
    button: '#9a7424',
    deckTop: '#ecd29a',
    deckBottom: '#a87d2a',
  },
  blue: {
    bodyTop: '#5b7fb8',
    bodyBottom: '#1b2d50',
    edge: '#9db8dd',
    button: '#152540',
    deckTop: '#49679a',
    deckBottom: '#182a49',
  },
};

export const FRAME_COLOR_OPTIONS: { id: FrameColorId; name: string }[] = [
  { id: 'black', name: '深空黑' },
  { id: 'white', name: '珍珠白' },
  { id: 'silver', name: '钛金属' },
  { id: 'gold', name: '香槟金' },
  { id: 'blue', name: '午夜蓝' },
];

export interface DeviceDef {
  type: DeviceType;
  name: string;
  portraitW: number;
  portraitH: number;
  landscapeW: number;
  landscapeH: number;
}

export const DEVICE_DEFS: Record<DeviceType, DeviceDef> = {
  phone: {
    type: 'phone',
    name: '手机',
    portraitW: 9.4,
    portraitH: 20.2,
    landscapeW: 20.2,
    landscapeH: 9.4,
  },
  tablet: {
    type: 'tablet',
    name: '平板',
    portraitW: 9,
    portraitH: 12,
    landscapeW: 12,
    landscapeH: 9,
  },
  laptop: {
    type: 'laptop',
    name: '电脑',
    portraitW: 16,
    portraitH: 10.6,
    landscapeW: 16,
    landscapeH: 10.6,
  },
};

export function deviceAspect(
  def: DeviceDef,
  orientation: Orientation,
): [number, number] {
  return orientation === 'portrait'
    ? [def.portraitW, def.portraitH]
    : [def.landscapeW, def.landscapeH];
}

function rr(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function rrTop(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rad = Math.min(r, w / 2, h);
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + rad);
  ctx.arcTo(x, y, x + rad, y, rad);
  ctx.lineTo(x + w - rad, y);
  ctx.arcTo(x + w, y, x + w, y + rad, rad);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

function drawSkeletonCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  accent: string,
) {
  ctx.fillStyle = '#ffffff';
  rr(ctx, x, y, w, h, Math.min(w, h) * 0.06);
  ctx.fill();
  ctx.fillStyle = accent;
  ctx.fillRect(x, y, w, h * 0.16);
  ctx.fillStyle = '#dfe3e9';
  rr(ctx, x + w * 0.06, y + h * 0.30, w * 0.66, h * 0.05, h * 0.025);
  ctx.fill();
  rr(ctx, x + w * 0.06, y + h * 0.44, w * 0.5, h * 0.05, h * 0.025);
  ctx.fill();
  rr(ctx, x + w * 0.06, y + h * 0.58, w * 0.66, h * 0.05, h * 0.025);
  ctx.fill();
}

function drawDemoUI(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  type: DeviceType,
  accent: string,
) {
  const w = sw;
  const h = sh;
  if (type === 'laptop') {
    // 浏览器窗口
    ctx.fillStyle = '#e2e6ec';
    ctx.fillRect(sx, sy, w, h * 0.085);
    ctx.fillStyle = '#ff5f57';
    ctx.beginPath();
    ctx.arc(sx + w * 0.025, sy + h * 0.0425, h * 0.012, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#febc2e';
    ctx.beginPath();
    ctx.arc(sx + w * 0.052, sy + h * 0.0425, h * 0.012, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#28c840';
    ctx.beginPath();
    ctx.arc(sx + w * 0.079, sy + h * 0.0425, h * 0.012, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    rr(ctx, sx + w * 0.11, sy + h * 0.02, w * 0.42, h * 0.045, h * 0.0225);
    ctx.fill();
    // 侧边栏
    ctx.fillStyle = '#d9dee5';
    ctx.fillRect(sx, sy + h * 0.085, w * 0.16, h * 0.915);
    ctx.fillStyle = '#c4cad2';
    for (let i = 0; i < 5; i += 1) {
      rr(ctx, sx + w * 0.025, sy + h * 0.12 + i * h * 0.065, w * 0.11, h * 0.018, h * 0.009);
      ctx.fill();
    }
    // 内容卡片
    for (let col = 0; col < 3; col += 1) {
      drawSkeletonCard(
        ctx,
        sx + w * 0.20 + col * w * 0.26,
        sy + h * 0.13,
        w * 0.24,
        h * 0.30,
        accent,
      );
    }
    return;
  }

  if (type === 'phone') {
    // 状态栏
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    rr(ctx, sx + w * 0.05, sy + h * 0.045, w * 0.13, h * 0.018, h * 0.009);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = h * 0.006;
    rr(ctx, sx + w * 0.78, sy + h * 0.047, w * 0.09, h * 0.016, h * 0.004);
    ctx.stroke();
    // 应用头部
    ctx.fillStyle = accent;
    ctx.fillRect(sx, sy + h * 0.10, w, h * 0.10);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    rr(ctx, sx + w * 0.06, sy + h * 0.125, w * 0.3, h * 0.02, h * 0.01);
    ctx.fill();
    rr(ctx, sx + w * 0.06, sy + h * 0.155, w * 0.2, h * 0.012, h * 0.006);
    ctx.fill();
    // 列表行
    for (let i = 0; i < 3; i += 1) {
      const ry = sy + h * 0.24 + i * h * 0.155;
      ctx.fillStyle = '#ffffff';
      rr(ctx, sx + w * 0.05, ry, w * 0.9, h * 0.135, w * 0.04);
      ctx.fill();
      ctx.fillStyle = '#dfe4ea';
      ctx.beginPath();
      ctx.arc(sx + w * 0.12, ry + h * 0.0675, w * 0.035, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#d3d9e0';
      rr(ctx, sx + w * 0.20, ry + h * 0.035, w * 0.5, h * 0.016, h * 0.008);
      ctx.fill();
      rr(ctx, sx + w * 0.20, ry + h * 0.072, w * 0.36, h * 0.014, h * 0.007);
      ctx.fill();
    }
    // 底部标签栏
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sx, sy + h * 0.905, w, h * 0.095);
    for (let i = 0; i < 4; i += 1) {
      ctx.fillStyle = i === 0 ? accent : '#c9d0d8';
      ctx.beginPath();
      ctx.arc(sx + w * (0.125 + i * 0.25), sy + h * 0.952, w * 0.028, 0, Math.PI * 2);
      ctx.fill();
    }
    return;
  }

  // 平板：头部 + 网格卡片
  ctx.fillStyle = accent;
  ctx.fillRect(sx, sy, w, h * 0.09);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  rr(ctx, sx + w * 0.05, sy + h * 0.028, w * 0.22, h * 0.028, h * 0.014);
  ctx.fill();
  for (let i = 0; i < 4; i += 1) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    drawSkeletonCard(
      ctx,
      sx + w * 0.06 + col * w * 0.47,
      sy + h * 0.16 + row * h * 0.42,
      w * 0.42,
      h * 0.34,
      accent,
    );
  }
}

function drawScreenContent(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  sw: number,
  sh: number,
  cfg: DeviceConfig,
  accent: string,
) {
  const r = Math.min(sw, sh) * 0.05;
  rr(ctx, sx, sy, sw, sh, r);
  ctx.save();
  ctx.clip();
  if (cfg.screenMode === 'green') {
    ctx.fillStyle = cfg.screenColor;
    ctx.fillRect(sx, sy, sw, sh);
  } else {
    ctx.fillStyle = '#eef1f6';
    ctx.fillRect(sx, sy, sw, sh);
    drawDemoUI(ctx, sx, sy, sw, sh, cfg.type, accent);
    const glass = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh);
    glass.addColorStop(0, 'rgba(255,255,255,0.14)');
    glass.addColorStop(0.45, 'rgba(255,255,255,0)');
    glass.addColorStop(1, 'rgba(255,255,255,0.08)');
    ctx.fillStyle = glass;
    ctx.fillRect(sx, sy, sw, sh);
  }
  ctx.restore();
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = Math.min(sw, sh) * 0.004;
  rr(ctx, sx, sy, sw, sh, r);
  ctx.stroke();
}

function drawPhone(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  cfg: DeviceConfig,
  style: FrameStyle,
  accent: string,
) {
  const landscape = W > H;
  const r = Math.min(W, H) * 0.22;
  const bodyGrad = ctx.createLinearGradient(0, 0, 0, H);
  bodyGrad.addColorStop(0, style.bodyTop);
  bodyGrad.addColorStop(1, style.bodyBottom);
  ctx.fillStyle = bodyGrad;
  rr(ctx, 0, 0, W, H, r);
  ctx.fill();
  ctx.strokeStyle = style.edge;
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = Math.min(W, H) * 0.012;
  rr(ctx, 0, 0, W, H, r);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // 侧键
  const bW = W * 0.024;
  const bR = bW * 0.5;
  ctx.fillStyle = style.button;
  if (landscape) {
    rr(ctx, W * 0.985, H * 0.34, bW, H * 0.16, bR);
    ctx.fill();
    rr(ctx, W * 0.985, H * 0.56, bW, H * 0.16, bR);
    ctx.fill();
  } else {
    rr(ctx, W * 0.982, H * 0.20, bW, H * 0.09, bR);
    ctx.fill();
    rr(ctx, W * 0.982, H * 0.33, bW, H * 0.09, bR);
    ctx.fill();
    rr(ctx, W * 0.982, H * 0.62, bW, H * 0.13, bR);
    ctx.fill();
  }

  const insetX = W * 0.045;
  const insetTop = H * (landscape ? 0.08 : 0.05);
  const insetBottom = H * 0.04;
  const sx = insetX;
  const sy = insetTop;
  const sw = W - insetX * 2;
  const sh = H - insetTop - insetBottom;
  drawScreenContent(ctx, sx, sy, sw, sh, cfg, accent);

  // 摄像头挖孔
  const holeR = Math.min(W, H) * 0.028;
  const hx = landscape ? sx + sw - holeR * 2.4 : W / 2;
  const hy = landscape ? H / 2 : sy + holeR * 1.7;
  ctx.beginPath();
  ctx.arc(hx, hy, holeR, 0, Math.PI * 2);
  ctx.fillStyle = '#05070a';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = holeR * 0.18;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(hx, hy, holeR * 0.45, 0, Math.PI * 2);
  ctx.fillStyle = '#16222e';
  ctx.fill();
}

function drawTablet(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  cfg: DeviceConfig,
  style: FrameStyle,
  accent: string,
) {
  const r = Math.min(W, H) * 0.10;
  const bodyGrad = ctx.createLinearGradient(0, 0, 0, H);
  bodyGrad.addColorStop(0, style.bodyTop);
  bodyGrad.addColorStop(1, style.bodyBottom);
  ctx.fillStyle = bodyGrad;
  rr(ctx, 0, 0, W, H, r);
  ctx.fill();
  ctx.strokeStyle = style.edge;
  ctx.globalAlpha = 0.85;
  ctx.lineWidth = Math.min(W, H) * 0.012;
  rr(ctx, 0, 0, W, H, r);
  ctx.stroke();
  ctx.globalAlpha = 1;

  const inset = Math.min(W, H) * 0.045;
  const sx = inset;
  const sy = inset * 1.15;
  const sw = W - inset * 2;
  const sh = H - inset * 2.15;
  drawScreenContent(ctx, sx, sy, sw, sh, cfg, accent);

  // 前摄
  const cr = Math.min(W, H) * 0.016;
  ctx.beginPath();
  ctx.arc(W / 2, inset * 0.55, cr, 0, Math.PI * 2);
  ctx.fillStyle = '#05070a';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = cr * 0.22;
  ctx.stroke();

  // 侧键
  const bW = W * 0.02;
  ctx.fillStyle = style.button;
  rr(ctx, W * 0.986, H * 0.42, bW, H * 0.09, bW * 0.5);
  ctx.fill();
  rr(ctx, W * 0.986, H * 0.55, bW, H * 0.09, bW * 0.5);
  ctx.fill();
}

function drawLaptop(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  cfg: DeviceConfig,
  style: FrameStyle,
  accent: string,
) {
  const lidH = H * 0.735;
  const deckH = H - lidH;

  // 屏幕盖板
  const lidGrad = ctx.createLinearGradient(0, 0, 0, lidH);
  lidGrad.addColorStop(0, style.bodyTop);
  lidGrad.addColorStop(1, style.bodyBottom);
  ctx.fillStyle = lidGrad;
  rrTop(ctx, 0, 0, W, lidH, Math.min(W, H) * 0.03);
  ctx.fill();
  ctx.strokeStyle = style.edge;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = Math.min(W, H) * 0.005;
  rrTop(ctx, 0, 0, W, lidH, Math.min(W, H) * 0.03);
  ctx.stroke();
  ctx.globalAlpha = 1;

  const insetX = W * 0.035;
  const insetTop = H * 0.045;
  const sw = W - insetX * 2;
  const sh = lidH - insetTop - H * 0.045;
  drawScreenContent(ctx, insetX, insetTop, sw, sh, cfg, accent);

  // 摄像头
  const cr = Math.min(W, H) * 0.012;
  ctx.beginPath();
  ctx.arc(W / 2, insetTop * 0.55, cr, 0, Math.PI * 2);
  ctx.fillStyle = '#05070a';
  ctx.fill();

  // 底座 + 键盘
  const deckGrad = ctx.createLinearGradient(0, lidH, 0, H);
  deckGrad.addColorStop(0, style.deckTop);
  deckGrad.addColorStop(1, style.deckBottom);
  ctx.fillStyle = deckGrad;
  rr(ctx, 0, lidH - H * 0.02, W, deckH + H * 0.02, Math.min(W, H) * 0.02);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, lidH - H * 0.012, W, H * 0.012);

  const kbY = lidH + deckH * 0.18;
  const kbW = W * 0.86;
  const kbH = deckH * 0.34;
  const kbX = (W - kbW) / 2;
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  rr(ctx, kbX, kbY, kbW, kbH, kbH * 0.06);
  ctx.fill();
  const cols = 12;
  const rows = 4;
  const gapX = kbW * 0.02;
  const gapY = kbH * 0.08;
  const keyW = (kbW - gapX * (cols + 1)) / cols;
  const keyH = (kbH - gapY * (rows + 1)) / rows;
  for (let c = 0; c < cols; c += 1) {
    for (let r = 0; r < rows; r += 1) {
      ctx.fillStyle = 'rgba(255,255,255,0.10)';
      rr(
        ctx,
        kbX + gapX + c * (keyW + gapX),
        kbY + gapY + r * (keyH + gapY),
        keyW,
        keyH,
        keyH * 0.25,
      );
      ctx.fill();
    }
  }

  // 触控板
  const tpW = W * 0.30;
  const tpH = deckH * 0.30;
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  rr(
    ctx,
    (W - tpW) / 2,
    lidH + deckH - tpH - deckH * 0.12,
    tpW,
    tpH,
    tpH * 0.3,
  );
  ctx.fill();
}

export function drawDevice(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  cfg: DeviceConfig,
  accent: string,
) {
  const def = DEVICE_DEFS[cfg.type];
  const [aw, ah] = deviceAspect(def, cfg.orientation);
  const style = FRAME_STYLES[cfg.frameColor];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w / aw, h / ah);
  switch (cfg.type) {
    case 'phone':
      drawPhone(ctx, aw, ah, cfg, style, accent);
      break;
    case 'tablet':
      drawTablet(ctx, aw, ah, cfg, style, accent);
      break;
    case 'laptop':
      drawLaptop(ctx, aw, ah, cfg, style, accent);
      break;
  }
  ctx.restore();
}
