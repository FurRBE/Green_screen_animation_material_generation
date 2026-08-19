import type {
  AnimationThemeId,
  AppState,
  AspectId,
  BackgroundMode,
  ColorThemeId,
  DeviceType,
  FrameColorId,
  Orientation,
  ScreenMode,
} from '../types';
import { ANIMATION_THEMES, COLOR_THEMES } from '../themes';
import { DEVICE_DEFS, FRAME_COLOR_OPTIONS } from '../devices';
import { ASPECT_OPTIONS, getExportSize } from '../renderer';
import type { ExportStatus } from '../useExporter';
import { ColorField, Section, Segmented, Select, Slider } from './ui';

interface ControlPanelProps {
  state: AppState;
  onDevice: (patch: Partial<AppState['device']>) => void;
  onLayout: (patch: Partial<AppState['layout']>) => void;
  onBackground: (patch: Partial<AppState['background']>) => void;
  onExport: (patch: Partial<AppState['exportCfg']>) => void;
  exportStatus: ExportStatus;
  exportRatio: number;
  exportMessage: string;
  onExportVideo: () => void;
  onExportPNG: () => void;
  onCancelExport: () => void;
}

const ALIGNMENTS: { label: string; x: number; y: number }[] = [
  { label: '居中', x: 50, y: 50 },
  { label: '左上', x: 20, y: 20 },
  { label: '右上', x: 80, y: 20 },
  { label: '左下', x: 20, y: 80 },
  { label: '右下', x: 80, y: 80 },
  { label: '底部', x: 50, y: 88 },
];

export function ControlPanel(props: ControlPanelProps) {
  const {
    state,
    onDevice,
    onLayout,
    onBackground,
    onExport,
    exportStatus,
    exportRatio,
    exportMessage,
    onExportVideo,
    onExportPNG,
    onCancelExport,
  } = props;
  const { device, layout, background, exportCfg } = state;
  const size = getExportSize(exportCfg);
  const aspect = ASPECT_OPTIONS.find((a) => a.id === exportCfg.aspect)!;
  const isCustom = exportCfg.aspect === 'custom';
  const recording = exportStatus === 'recording';

  const handleAspect = (id: AspectId) => {
    const next = ASPECT_OPTIONS.find((a) => a.id === id)!;
    onExport({ aspect: id, presetId: next.presets[0]?.id ?? '' });
  };

  return (
    <aside className="control-panel">
      <Section title="设备边框">
        <div className="row">
          <Segmented<DeviceType>
            options={(
              Object.values(DEVICE_DEFS) as {
                type: DeviceType;
                name: string;
              }[]
            ).map((d) => ({ value: d.type, label: d.name }))}
            value={device.type}
            onChange={(type) => onDevice({ type })}
          />
        </div>
        {device.type !== 'laptop' && (
          <div className="row">
            <Segmented<Orientation>
              options={[
                { value: 'portrait', label: '竖屏' },
                { value: 'landscape', label: '横屏' },
              ]}
              value={device.orientation}
              onChange={(orientation) => onDevice({ orientation })}
            />
          </div>
        )}
        <Select
          label="边框配色"
          value={device.frameColor}
          onChange={(v) => onDevice({ frameColor: v as FrameColorId })}
          options={FRAME_COLOR_OPTIONS.map((f) => ({
            value: f.id,
            label: f.name,
          }))}
        />
        <div className="row">
          <Segmented<ScreenMode>
            options={[
              { value: 'green', label: '屏幕绿幕' },
              { value: 'demo', label: '演示界面' },
            ]}
            value={device.screenMode}
            onChange={(screenMode) => onDevice({ screenMode })}
          />
        </div>
        {device.screenMode === 'green' && (
          <ColorField
            label="绿幕颜色"
            value={device.screenColor}
            onChange={(screenColor) => onDevice({ screenColor })}
          />
        )}
        <div className="row toggle-row">
          <span className="row-label">设备投影</span>
          <button
            type="button"
            className={device.shadow ? 'switch on' : 'switch'}
            onClick={() => onDevice({ shadow: !device.shadow })}
            aria-label="设备投影"
          >
            <span className="switch-knob" />
          </button>
        </div>
      </Section>

      <Section title="画面布局">
        <Slider
          label="X 轴位置"
          value={layout.x}
          min={0}
          max={100}
          step={0.5}
          onChange={(x) => onLayout({ x })}
          format={(v) => `${v.toFixed(1)}%`}
        />
        <Slider
          label="Y 轴位置"
          value={layout.y}
          min={0}
          max={100}
          step={0.5}
          onChange={(y) => onLayout({ y })}
          format={(v) => `${v.toFixed(1)}%`}
        />
        <Slider
          label="大小缩放"
          value={layout.scale}
          min={20}
          max={250}
          step={1}
          onChange={(scale) => onLayout({ scale })}
          format={(v) => `${v}%`}
        />
        <div className="align-btns">
          {ALIGNMENTS.map((a) => (
            <button
              key={a.label}
              type="button"
              className="btn btn-small"
              onClick={() => onLayout({ x: a.x, y: a.y })}
            >
              {a.label}
            </button>
          ))}
        </div>
      </Section>

      <Section title="背景动画">
        <div className="row">
          <Segmented<BackgroundMode>
            options={[
              { value: 'animated', label: '动画背景' },
              { value: 'green', label: '全屏绿幕' },
            ]}
            value={background.mode}
            onChange={(mode) => onBackground({ mode })}
          />
        </div>
        <div className="theme-grid">
          {ANIMATION_THEMES.map((th) => (
            <button
              key={th.id}
              type="button"
              className={
                background.theme === th.id ? 'theme-card active' : 'theme-card'
              }
              onClick={() => onBackground({ theme: th.id as AnimationThemeId })}
            >
              <span className="theme-name">{th.name}</span>
              <span className="theme-desc">{th.desc}</span>
            </button>
          ))}
        </div>
        <div className="swatches">
          {COLOR_THEMES.map((c) => (
            <button
              key={c.id}
              type="button"
              className={
                background.colorTheme === c.id && !background.customColors
                  ? 'swatch active'
                  : 'swatch'
              }
              style={{ background: `linear-gradient(160deg, ${c.from}, ${c.to})` }}
              onClick={() =>
                onBackground({
                  colorTheme: c.id as ColorThemeId,
                  customColors: false,
                })
              }
            >
              <span className="swatch-name">{c.name}</span>
            </button>
          ))}
          <button
            type="button"
            className={background.customColors ? 'swatch custom active' : 'swatch custom'}
            style={{
              background:
                'conic-gradient(#f66,#ff0,#0f0,#0ff,#66f,#f0f,#f66)',
            }}
            onClick={() => onBackground({ customColors: true })}
          >
            <span className="swatch-name">自定义</span>
          </button>
        </div>
        {background.customColors && (
          <div className="custom-colors">
            <ColorField
              label="渐变起点"
              value={background.colorFrom}
              onChange={(colorFrom) => onBackground({ colorFrom })}
            />
            <ColorField
              label="渐变终点"
              value={background.colorTo}
              onChange={(colorTo) => onBackground({ colorTo })}
            />
          </div>
        )}
        <Slider
          label="动画速度"
          value={background.speed}
          min={0.1}
          max={3}
          step={0.1}
          onChange={(speed) => onBackground({ speed })}
          format={(v) => `${v.toFixed(1)}x`}
        />
        <Slider
          label="元素密度"
          value={background.density}
          min={0.25}
          max={2}
          step={0.05}
          onChange={(density) => onBackground({ density })}
          format={(v) => `${v.toFixed(2)}x`}
        />
      </Section>

      <Section title="导出设置">
        <div className="row">
          <Segmented<AspectId>
            options={ASPECT_OPTIONS.map((a) => ({ value: a.id, label: a.label }))}
            value={exportCfg.aspect}
            onChange={handleAspect}
          />
        </div>
        {isCustom ? (
          <div className="custom-size">
            <input
              className="num-input"
              type="number"
              min={64}
              max={7680}
              value={exportCfg.customWidth}
              onChange={(e) =>
                onExport({
                  customWidth: Math.max(64, Number(e.target.value) || 64),
                })
              }
            />
            <span className="dim">×</span>
            <input
              className="num-input"
              type="number"
              min={64}
              max={7680}
              value={exportCfg.customHeight}
              onChange={(e) =>
                onExport({
                  customHeight: Math.max(64, Number(e.target.value) || 64),
                })
              }
            />
          </div>
        ) : (
          <Select
            label="分辨率"
            value={exportCfg.presetId}
            onChange={(presetId) => onExport({ presetId })}
            options={aspect.presets.map((p) => ({
              value: p.id,
              label: p.label,
            }))}
          />
        )}
        <div className="size-line">
          输出尺寸：<strong>{size.width} × {size.height}</strong>
        </div>
        <div className="row">
          <Segmented<'30' | '60'>
            options={[
              { value: '30', label: '30 fps' },
              { value: '60', label: '60 fps' },
            ]}
            value={String(exportCfg.fps) as '30' | '60'}
            onChange={(v) => onExport({ fps: Number(v) as 30 | 60 })}
          />
        </div>
        <Slider
          label="导出时长"
          value={exportCfg.duration}
          min={2}
          max={30}
          step={1}
          onChange={(duration) => onExport({ duration })}
          format={(v) => `${v}s`}
        />
        <button
          type="button"
          className="btn btn-primary btn-block"
          disabled={recording}
          onClick={onExportVideo}
        >
          {recording ? '导出中…' : '导出 WebM 绿幕视频'}
        </button>
        <div className="btn-row">
          {recording ? (
            <button
              type="button"
              className="btn btn-danger btn-block"
              onClick={onCancelExport}
            >
              停止导出
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-block"
              onClick={onExportPNG}
            >
              导出当前帧 PNG
            </button>
          )}
        </div>
        {recording && (
          <div className="progress">
            <div
              className="progress-bar"
              style={{ width: `${Math.round(exportRatio * 100)}%` }}
            />
          </div>
        )}
        {exportMessage && (
          <p className={exportStatus === 'error' ? 'hint error' : 'hint'}>
            {exportMessage}
          </p>
        )}
        <p className="hint">
          提示：4K / 60fps 导出较耗性能，建议导出时保持页面在前台；完成后用剪辑软件的「色度键 / 绿幕抠像」即可替换屏幕内容。
        </p>
      </Section>
    </aside>
  );
}
