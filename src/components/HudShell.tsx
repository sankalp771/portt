import {
  Anchor,
  ChevronLeft,
  ChevronRight,
  Compass,
  Expand,
  Gamepad2,
  HelpCircle,
  Navigation,
  X,
} from 'lucide-react';
import { PORTFOLIO_DATA, PORTS } from '../data/portfolio';
import { THEMES } from '../data/themes';
import { SteerInput, TelemetrySnapshot } from '../scene/HarborScene';
import { VersionId } from '../types/portfolio';
import { PortContentPanel } from './PortContentPanel';
import { PubgMobileControls } from './PubgMobileControls';
import { VersionSwitcher } from './VersionSwitcher';

interface HudShellProps {
  version: VersionId;
  onVersionChange: (v: VersionId) => void;
  activePortIndex: number;
  onSelectPort: (index: number) => void;
  freeSail: boolean;
  onToggleFreeSail: () => void;
  onEngageJoystick: () => void;
  manifestOpen: boolean;
  onSetManifestOpen: (open: boolean) => void;
  onOpenHelp: () => void;
  telemetry: TelemetrySnapshot;
  steerInputRef: React.MutableRefObject<SteerInput>;
}

export function HudShell({
  version,
  onVersionChange,
  activePortIndex,
  onSelectPort,
  freeSail,
  onToggleFreeSail,
  onEngageJoystick,
  manifestOpen,
  onSetManifestOpen,
  onOpenHelp,
  telemetry,
  steerInputRef,
}: HudShellProps) {
  const theme = THEMES[version];
  const isV2 = version === '2';
  const isV3 = version === '3';

  const cardSurface = isV2
    ? 'bg-gradient-to-br from-[#0b1c36]/85 via-[#071326]/85 to-[#0e2444]/85 border border-cyan-300/30 text-slate-100 rounded-3xl backdrop-blur-2xl shadow-[0_20px_60px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(103,232,249,0.2)]'
    : isV3
      ? 'bg-[#fffdf8] border-2 border-slate-900 text-slate-900 rounded-2xl shadow-[6px_6px_0px_#0f172a]'
      : 'bg-[#f8fcff] border border-sky-200 text-slate-950 rounded-3xl backdrop-blur-xl shadow-[0_18px_48px_rgba(15,23,42,0.24)]';

  const chipSurface = isV2
    ? 'bg-[#0a1a33]/75 border border-cyan-300/30 text-cyan-50 rounded-full backdrop-blur-xl shadow-[0_8px_24px_rgba(0,0,0,0.3)]'
    : isV3
      ? 'bg-[#fffdf8] border-2 border-slate-900 text-slate-900 rounded-xl shadow-[3px_3px_0px_#0f172a]'
      : 'bg-[#f8fcff] border border-sky-200 text-slate-900 rounded-full backdrop-blur-md shadow-[0_8px_24px_rgba(15,23,42,0.18)]';

  const v1Accent = 'text-sky-700';

  const activePort = PORTS[activePortIndex] ?? PORTS[0];
  const activeTitle = activePort.titles[version];

  return (
    <>
      {/* Mobile compass, directional stick, and port details shortcut */}
      <PubgMobileControls
        version={version}
        heading={telemetry.heading}
        knots={telemetry.knots}
        activePortCode={activePort.code}
        steerInputRef={steerInputRef}
        onEngageJoystick={onEngageJoystick}
        onOpenManifest={() => onSetManifestOpen(true)}
      />

      <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-2.5 pb-[max(10px,env(safe-area-inset-bottom))] sm:p-5">
        {/* TOP BAR */}
        <header className="flex items-center justify-between gap-2">
          {/* Left: Brand */}
          <div className={`pointer-events-auto flex items-center gap-2 px-3 py-1.5 ${chipSurface}`}>
            <Anchor
              className={`w-4 h-4 shrink-0 ${
                isV2 ? 'text-cyan-400' : isV3 ? 'text-[#d95d39]' : v1Accent
              }`}
            />
            <div className="leading-tight">
              <div className="font-display text-xs sm:text-sm font-bold">{PORTFOLIO_DATA.captainName}</div>
              <div className={`hidden sm:block text-[10px] font-mono ${isV2 ? 'text-cyan-200/70' : isV3 ? 'text-slate-500' : 'text-slate-600'}`}>
                {theme.shipLabel}
              </div>
            </div>
          </div>

          {/* Center: Version Switcher */}
          <div className="pointer-events-auto">
            <VersionSwitcher version={version} onChange={onVersionChange} />
          </div>

          {/* Right: Telemetry + Free-Sail (Desktop) + Help (?) */}
          <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
            <div className={`hidden lg:flex items-center gap-2 px-3 py-1.5 text-[11px] font-mono ${chipSurface}`}>
              <Compass className={`w-3.5 h-3.5 ${isV2 ? 'text-cyan-400' : isV3 ? 'text-sky-600' : v1Accent}`} />
              <span>{telemetry.knots.toFixed(1)} kts</span>
              <span className="opacity-40">|</span>
              <span>{String(telemetry.heading).padStart(3, '0')}°</span>
            </div>

            <button
              type="button"
              onClick={onToggleFreeSail}
              data-tour-target="helm"
              title="Toggle between guided route and free-sail steering"
              className={`hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold cursor-pointer transition-all ${
                freeSail
                  ? isV2
                    ? 'bg-gradient-to-r from-cyan-400 to-sky-400 text-slate-950 rounded-full shadow-[0_0_16px_rgba(34,211,238,0.45)]'
                    : isV3
                      ? 'bg-[#d95d39] text-white rounded-xl border-2 border-slate-900 shadow-[3px_3px_0px_#0f172a]'
                      : 'bg-sky-700 text-white rounded-full shadow-lg'
                  : chipSurface
              }`}
            >
              {freeSail ? <Gamepad2 className="w-3.5 h-3.5" /> : <Navigation className="w-3.5 h-3.5" />}
              <span>{freeSail ? 'Free Sail' : 'Guided'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenHelp}
              title="Controls & Guide"
              aria-label="Open controls guide"
              className={`min-h-10 min-w-10 p-2 sm:px-2.5 sm:py-1.5 inline-flex items-center justify-center gap-1 text-xs font-semibold cursor-pointer ${chipSurface}`}
            >
              <HelpCircle className={`w-4 h-4 ${isV2 ? 'text-cyan-300' : isV3 ? '' : v1Accent}`} />
              <span className="hidden sm:inline">Guide</span>
            </button>
          </div>
        </header>

        {/* MOBILE COMPACT DOCK BANNER (Top-Center below Compass, leaves 3D center & PUBG controls clear!) */}
        <div className="md:hidden flex justify-center mt-[58px]">
          <button
            type="button"
            onClick={() => onSetManifestOpen(true)}
            data-tour-target="manifest"
            className={`pointer-events-auto inline-flex items-center gap-2 px-3 py-1 text-[11px] font-semibold cursor-pointer transition-transform active:scale-95 ${chipSurface}`}
          >
            <span className="font-mono opacity-75">{activePort.code}</span>
            <span className="truncate max-w-[155px]">{activeTitle.name}</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
                isV2
                  ? 'bg-cyan-400 text-slate-950'
                  : isV3
                    ? 'bg-[#d95d39] text-white'
                    : 'bg-sky-700 text-white'
              }`}
            >
              Inspect
            </span>
          </button>
        </div>

        {/* DESKTOP MIDDLE: RIGHT ROUTE RAIL ONLY (No giant left card blocking the sea!) */}
        <div className="hidden md:flex items-center justify-end my-auto">
          <nav aria-label="Port waypoints" className="pointer-events-auto flex flex-col items-end gap-2">
            <div className={`p-2 flex flex-col gap-1 ${cardSurface}`}>
              {PORTS.map((port) => {
                const active = port.index === activePortIndex;
                return (
                  <button
                    key={port.id}
                    type="button"
                    onClick={() => onSelectPort(port.index)}
                    data-tour-target="ports"
                    className={`flex items-center justify-between gap-3 px-3 py-1.5 text-left text-xs rounded-full transition-all cursor-pointer ${
                      active
                        ? isV2
                          ? 'bg-gradient-to-r from-cyan-400 to-sky-400 text-slate-950 font-semibold shadow-[0_0_16px_rgba(34,211,238,0.35)]'
                          : isV3
                            ? 'bg-[#d95d39] text-white font-semibold'
                            : 'bg-sky-700 text-white font-semibold'
                        : isV2 || isV3
                          ? 'hover:bg-current/10 opacity-80 hover:opacity-100'
                          : 'text-slate-800 hover:bg-sky-100'
                    }`}
                  >
                    <span className="font-mono text-[10px] opacity-80">{port.code}</span>
                    <span className="truncate max-w-[135px]">{port.titles[version].name}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={activePortIndex <= 0}
                onClick={() => onSelectPort(Math.max(0, activePortIndex - 1))}
                className={`p-2 disabled:opacity-35 cursor-pointer ${chipSurface}`}
                aria-label="Previous port"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                disabled={activePortIndex >= PORTS.length - 1}
                onClick={() => onSelectPort(Math.min(PORTS.length - 1, activePortIndex + 1))}
                className={`p-2 disabled:opacity-35 cursor-pointer ${chipSurface}`}
                aria-label="Next port"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </nav>
        </div>

        {/* DESKTOP COMPACT DOCKING TOAST + CONTROLS HINT */}
        <div className="hidden md:flex items-end justify-between gap-4">
          <div className={`pointer-events-auto flex items-center gap-3 px-4 py-2.5 max-w-md ${cardSurface}`}>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span
                  className={`font-mono text-[10px] px-2 py-0.5 rounded-full ${
                    isV2
                      ? 'bg-cyan-400/20 text-cyan-300'
                      : isV3
                        ? 'bg-amber-100 text-slate-900 border border-slate-900'
                        : 'bg-sky-100 text-sky-800'
                  }`}
                >
                  {activePort.code}
                </span>
                <span className="font-display text-sm font-bold truncate">{activeTitle.name}</span>
              </div>
              <p className={`text-[11px] truncate mt-0.5 ${isV2 ? 'text-cyan-100/75' : isV3 ? 'text-slate-500' : 'text-slate-700'}`}>
                {activeTitle.subtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSetManifestOpen(true)}
              data-tour-target="manifest"
              className={`shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-all ${
                isV2
                  ? 'bg-gradient-to-r from-cyan-400 to-sky-400 text-slate-950 rounded-full hover:brightness-110'
                  : isV3
                    ? 'bg-[#d95d39] text-white rounded-xl border-2 border-slate-900 shadow-[2px_2px_0px_#0f172a]'
                    : 'bg-sky-700 text-white rounded-full hover:bg-sky-800'
              }`}
            >
              <Expand className="w-3.5 h-3.5" /> Open Manifest
            </button>
          </div>

          <div className={`pointer-events-auto px-3.5 py-1.5 text-[11px] font-medium ${chipSurface}`}>
            {freeSail
              ? 'WASD / Arrows to steer · Drag sea to orbit · Click any port to dock'
              : 'Scroll to sail · Drag sea to orbit · Click Open Manifest to inspect'}
          </div>
        </div>

        {/* MOBILE BOTTOM PORT PILL STRIP */}
        <div className="md:hidden mt-auto flex items-center gap-1.5 overflow-x-auto pb-0.5 pointer-events-auto">
          {PORTS.map((port) => {
            const active = port.index === activePortIndex;
            return (
              <button
                key={port.id}
                type="button"
                onClick={() => onSelectPort(port.index)}
                data-tour-target="ports"
                className={`min-h-10 px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-all ${
                  active
                    ? isV2
                      ? 'bg-gradient-to-r from-cyan-400 to-sky-400 text-slate-950 rounded-full shadow-[0_0_16px_rgba(34,211,238,0.4)]'
                      : isV3
                        ? 'bg-[#d95d39] text-white rounded-xl border-2 border-slate-900'
                    : 'bg-sky-700 text-white rounded-full shadow-md'
                    : chipSurface
                }`}
              >
                {port.code} · {port.titles[version].name.split(' ')[0]}
              </button>
            );
          })}
        </div>
      </div>

      {/* ON-DEMAND PORT MANIFEST MODAL (Only appears when user clicks Inspect / Open Manifest!) */}
      {manifestOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-3 sm:p-6 bg-slate-950/50 backdrop-blur-sm"
          onClick={() => onSetManifestOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-lg max-h-[82dvh] flex flex-col overflow-hidden ${cardSurface}`}
          >
            {/* Modal Top Bar */}
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-current/10">
              <div className="flex items-center gap-2">
                <span className={`text-[10px] font-mono uppercase tracking-wider ${isV2 ? 'text-cyan-300' : isV3 ? 'text-slate-500' : 'text-slate-700'}`}>
                  {theme.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSetManifestOpen(false)}
                aria-label="Close port manifest"
                className={`p-1.5 rounded-full cursor-pointer ${
                  isV2
                    ? 'hover:bg-white/10 text-slate-300'
                    : isV3
                      ? 'hover:bg-slate-100 text-slate-600'
                      : 'hover:bg-sky-100 text-sky-700'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Scrollable Port Details */}
            <div className="p-5 overflow-y-auto">
              <PortContentPanel
                version={version}
                activePortIndex={activePortIndex}
                onSailToPort={(idx) => {
                  onSelectPort(idx);
                  onSetManifestOpen(false);
                }}
              />
            </div>

            {/* Modal Footer: Prev / Next Port */}
            <div className="flex items-center justify-between px-5 py-3 border-t border-current/10 text-xs">
              <button
                type="button"
                disabled={activePortIndex <= 0}
                onClick={() => onSelectPort(Math.max(0, activePortIndex - 1))}
                className="inline-flex items-center gap-1 font-semibold disabled:opacity-35 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> Prev Port
              </button>
              <span className={`font-mono text-[11px] ${isV2 || isV3 ? 'opacity-65' : 'opacity-85'}`}>
                {activePort.code} / PT-0{PORTS.length}
              </span>
              <button
                type="button"
                disabled={activePortIndex >= PORTS.length - 1}
                onClick={() => onSelectPort(Math.min(PORTS.length - 1, activePortIndex + 1))}
                className="inline-flex items-center gap-1 font-semibold disabled:opacity-35 cursor-pointer"
              >
                Next Port <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
