export type DeviceType = 'phone' | 'tablet' | 'laptop';
export type Orientation = 'portrait' | 'landscape';
export type FrameColorId = 'black' | 'white' | 'silver' | 'gold' | 'blue';
export type ScreenMode = 'green' | 'demo';
export type AnimationThemeId = 'geometric' | 'glow' | 'neon' | 'particles';
export type ColorThemeId =
  | 'neon'
  | 'aurora'
  | 'sunset'
  | 'mint'
  | 'ocean'
  | 'peach'
  | 'mono'
  | 'matrix';
export type BackgroundMode = 'animated' | 'green';
export type AspectId = '16:9' | '9:16' | '1:1' | '4:3' | 'custom';

export interface DeviceConfig {
  type: DeviceType;
  orientation: Orientation;
  frameColor: FrameColorId;
  screenMode: ScreenMode;
  screenColor: string;
  shadow: boolean;
}

export interface LayoutConfig {
  /** 设备中心点 X，0-100，表示占画面宽度的百分比 */
  x: number;
  /** 设备中心点 Y，0-100，表示占画面高度的百分比 */
  y: number;
  /** 缩放百分比，100 表示设备适配画面 82% */
  scale: number;
}

export interface BackgroundConfig {
  mode: BackgroundMode;
  theme: AnimationThemeId;
  colorTheme: ColorThemeId;
  customColors: boolean;
  colorFrom: string;
  colorTo: string;
  speed: number;
  density: number;
}

export interface ResolutionPreset {
  id: string;
  label: string;
  width: number;
  height: number;
}

export interface ExportConfig {
  aspect: AspectId;
  presetId: string;
  customWidth: number;
  customHeight: number;
  fps: 30 | 60;
  duration: number;
}

export interface AppState {
  device: DeviceConfig;
  layout: LayoutConfig;
  background: BackgroundConfig;
  exportCfg: ExportConfig;
}
