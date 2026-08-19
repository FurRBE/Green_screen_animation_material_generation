import type { AnimationThemeId, ColorThemeId } from './types';

export interface ColorTheme {
  id: ColorThemeId;
  name: string;
  from: string;
  to: string;
  accents: string[];
  glow: string;
}

export const COLOR_THEMES: ColorTheme[] = [
  {
    id: 'neon',
    name: '赛博霓虹',
    from: '#120f3d',
    to: '#3d2a75',
    accents: ['#00f5ff', '#ff2e88', '#a78bfa', '#ffffff'],
    glow: '#00f5ff',
  },
  {
    id: 'aurora',
    name: '极光幻彩',
    from: '#062a3a',
    to: '#0e6e5c',
    accents: ['#38ef7d', '#7ff7d4', '#2dd4bf', '#eafff0'],
    glow: '#38ef7d',
  },
  {
    id: 'sunset',
    name: '落日暖橙',
    from: '#4a1942',
    to: '#e96443',
    accents: ['#ffd194', '#ff9a5a', '#f6d365', '#fff3e0'],
    glow: '#ff9a5a',
  },
  {
    id: 'mint',
    name: '清新薄荷',
    from: '#0b3d3a',
    to: '#14b8a6',
    accents: ['#ccfbf1', '#5eead4', '#f0fdfa', '#2dd4bf'],
    glow: '#5eead4',
  },
  {
    id: 'ocean',
    name: '静谧海蓝',
    from: '#16283f',
    to: '#2c7da0',
    accents: ['#a9d6e5', '#89c2d9', '#e0fbfc', '#468faf'],
    glow: '#89c2d9',
  },
  {
    id: 'peach',
    name: '蜜桃粉紫',
    from: '#4f1d3a',
    to: '#f2727d',
    accents: ['#ffd1dc', '#ffe29f', '#ffb199', '#fff0f3'],
    glow: '#ffb199',
  },
  {
    id: 'mono',
    name: '黑白极简',
    from: '#111827',
    to: '#374151',
    accents: ['#f9fafb', '#9ca3af', '#e5e7eb', '#6b7280'],
    glow: '#f9fafb',
  },
  {
    id: 'matrix',
    name: '暗夜绿光',
    from: '#03170f',
    to: '#0d3b2a',
    accents: ['#00ff88', '#7dffb8', '#c8ffe0', '#2bff9c'],
    glow: '#00ff88',
  },
];

export interface AnimationTheme {
  id: AnimationThemeId;
  name: string;
  desc: string;
}

export const ANIMATION_THEMES: AnimationTheme[] = [
  { id: 'geometric', name: '几何图形', desc: '漂浮旋转的圆形 / 三角 / 方块' },
  { id: 'glow', name: '光晕光斑', desc: '柔和光斑缓慢漂移' },
  { id: 'neon', name: '霓虹流线', desc: '流动的霓虹光波' },
  { id: 'particles', name: '粒子星尘', desc: '闪烁的细碎星尘' },
];
