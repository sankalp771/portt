import { useState } from 'react';
import {
  Anchor,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  Gamepad2,
  Navigation,
} from 'lucide-react';
import { PORTFOLIO_DATA, PORTS } from '../data/portfolio';
import { THEMES } from '../data/themes';
import { TelemetrySnapshot, SteerInput } from '../scene/HarborScene';
import { VersionId } from '../types/portfolio';
import { PortContentPanel } from './PortContentPanel';
import { VersionSwitcher } from './VersionSwitcher';

interface HudShellProps {
  version: VersionId;
  onVersionChange: (v: VersionId) => void;
  activePortIndex: number;
  onSelectPort: (index: number) => void;
  freeSail: boolean;
  onToggleFreeSail: () => void;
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
  telemetry,
  steerInputRef,
}: HudShellProps) {
  const [desktopCollapsed, setDesktopCollapsed] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState(true);

  const theme = THEMES[version];
  const isV2 = version === '2';
  const isV3 = version === '3';

  const cardSurface = isV2
    ? 'bg-slate-950/90 border border-cyan-500/35 text-slate-100 rounded-xl backdrop-blur-xl shadow-[0_0_32px_rgba(6,182,212,0.14)]'
    : isV3
      ? 'bg-[#fffdf8] border-2 border-slate-900 text-slate-900 rounded-2xl shadow-[5px_5px_0px_#0f172a]'
      : 'bg-white/90 border border-white/80 text-slate-900 rounded-2xl backdrop-blur-xl shadow-xl';

  const chipSurface = isV2
    ? 'bg-slate-950/90 border border-cyan-500/35 text-slate-100 rounded-lg backdrop-blur-md'
    : isV3
      ? 'bg-[#fffdf8] border-2 border-slate-900 text-slate-900 rounded-xl shadow-[3px_3px_0px_#0f172a]'
      : 'bg-white/90 border border-white/80 text-slate-900 rounded-full backdrop-blur-md shadow-lg';

  const setSteer = (forward: number, turn: number) => {
    steerInputRef.current.forward = forward;
    steerInputRef.current.turn = turn;
  };

  const activePort = PORTS[activePortIndex] ?? PORTS[0];

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-3 sm:p-5">
      {/* TOP BAR */}
      <header className="flex items-center justify-between gap-2">
        {/* Left: Brand */}
        <div className={`pointer-events-auto flex items-center gap-2 px-3 py-1.5 ${chipSurface}`}>
          <Anchor className={`w-4 h-4 shrink-0 ${isV2 ? 'text-cyan-400' : isV3 ? 'text-[#d95d39]' : 'text-sky-600'}`} />
          <div className="leading-tight">
            <div className="font-display text-xs sm:text-sm font-bold">{PORTFOLIO_DATA.captainName}</div>
            <div className={`hidden sm:block text-[10px] font-mono ${isV2 ? 'text-slate-400' : 'text-slate-500'}`}>
              {theme.shipLabel}
            </div>
          </div>
        </div>

        {/* Center: Version Switcher */}
        <div className="pointer-events-auto">
          <VersionSwitcher version={version} onChange={onVersionChange} />
        </div>

        {/* Right: Free Sail + Telemetry */}
        <div className="pointer-events-auto flex items-center gap-2">
          <div className={`hidden lg:flex items-center gap-2 px-3 py-1.5 text-[11px] font-mono ${chipSurface}`}>
            <Compass className={`w-3.5 h-3.5 ${isV2 ? 'text-cyan-400' : 'text-sky-600'}`} />
            <span>{telemetry.knots.toFixed(1)} kts</span>
            <span className="opacity-40">|</span>
            <span>{String(telemetry.heading).padStart(3, '0')}°</span>
          </div>

          <button
            type="button"
            onClick={onToggleFreeSail}
            title="Toggle between guided route sailing and free-sail steering"
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] sm:text-xs font-semibold cursor-pointer transition-all ${
              freeSail
                ? isV2
                  ? 'bg-cyan-400 text-slate-950 rounded-lg border border-cyan-200'
                  : isV3
                    ? 'bg-[#d95d39] text-white rounded-xl border-2 border-slate-900 shadow-[3px_3px_0px_#0f172a]'
                    : 'bg-sky-600 text-white rounded-full shadow-lg'
                : chipSurface
            }`}
          >
            {freeSail ? <Gamepad2 className="w-3.5 h-3.5" /> : <Navigation className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{freeSail ? 'Free Sail' : 'Guided'}</span>
          </button>
        </div>
      </header>

      {/* MIDDLE AREA: DESKTOP DOCKED CARD + RIGHT ROUTE RAIL */}
      <div className="hidden md:flex items-end justify-between gap-4 my-auto">
        {/* Left Docked Card */}
        <aside className="pointer-events-auto w-[390px] max-w-[42vw]">
          {desktopCollapsed ? (
            <button
              type="button"
              onClick={() => setDesktopCollapsed(false)}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold cursor-pointer ${chipSurface}`}
            >
              <ChevronUp className="w-4 h-4" />
              <span>
                {activePort.code} · {activePort.titles[version].name}
              </span>
            </button>
          ) : (
            <div className={`p-4 sm:p-5 max-h-[calc(100vh-145px)] overflow-y-auto ${cardSurface}`}>
              <div className="flex items-center justify-between mb-2 pb-2 border-b border-current/10">
                <span className={`text-[10px] font-mono uppercase tracking-wider ${isV2 ? 'text-cyan-400' : 'text-slate-500'}`}>
                  {theme.name}
                </span>
                <button
                  type="button"
                  onClick={() => setDesktopCollapsed(true)}
                  className="p-1 rounded-md opacity-60 hover:opacity-100 cursor-pointer"
                  aria-label="Collapse panel"
                >
                  <ChevronDown className="w-4 h-4" />
                </button>
              </div>
              <PortContentPanel
                version={version}
                activePortIndex={activePortIndex}
                onSailToPort={onSelectPort}
              />
            </div>
          )}
        </aside>

        {/* Right Vertical Port Route Rail */}
        <nav aria-label="Port waypoints" className="pointer-events-auto flex flex-col items-end gap-2">
          <div className={`p-2 flex flex-col gap-1 ${cardSurface}`}>
            {PORTS.map((port) => {
              const active = port.index === activePortIndex;
              return (
                <button
                  key={port.id}
                  type="button"
                  onClick={() => onSelectPort(port.index)}
                  className={`flex items-center justify-between gap-3 px-2.5 py-1.5 text-left text-xs rounded-lg transition-all cursor-pointer ${
                    active
                      ? isV2
                        ? 'bg-cyan-400 text-slate-950 font-semibold'
                        : isV3
                          ? 'bg-[#d95d39] text-white font-semibold'
                          : 'bg-sky-600 text-white font-semibold'
                      : 'hover:bg-current/5 opacity-80 hover:opacity-100'
                  }`}
                >
                  <span className="font-mono text-[10px] opacity-80">{port.code}</span>
                  <span className="truncate max-w-[130px]">{port.titles[version].name}</span>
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

      {/* DESKTOP BOTTOM HINT OR FREE-SAIL WASD BADGE */}
      <div className="hidden md:flex items-center justify-center">
        <div className={`pointer-events-auto px-3.5 py-1 text-[11px] font-medium ${chipSurface}`}>
          {freeSail
            ? 'Free-Sail Active: Use WASD or Arrow Keys to steer around the harbor'
            : 'Scroll anywhere to sail between ports · Click any port marker to dock'}
        </div>
      </div>

      {/* MOBILE BOTTOM SHEET + PORT PILLS */}
      <div className="md:hidden flex flex-col gap-2">
        {/* Mobile Virtual Helm when Free-Sail is on */}
        {freeSail && (
          <div className="pointer-events-auto self-end grid grid-cols-3 gap-1 p-1.5 rounded-xl bg-slate-950/75 border border-white/20 text-white backdrop-blur-md">
            <div />
            <button
              type="button"
              onPointerDown={() => setSteer(1, 0)}
              onPointerUp={() => setSteer(0, 0)}
              onPointerLeave={() => setSteer(0, 0)}
              className="w-9 h-9 rounded-lg bg-white/15 active:bg-white/35 flex items-center justify-center text-xs font-bold"
            >
              ▲
            </button>
            <div />
            <button
              type="button"
              onPointerDown={() => setSteer(0.5, 1)}
              onPointerUp={() => setSteer(0, 0)}
              onPointerLeave={() => setSteer(0, 0)}
              className="w-9 h-9 rounded-lg bg-white/15 active:bg-white/35 flex items-center justify-center text-xs font-bold"
            >
              ◀
            </button>
            <button
              type="button"
              onPointerDown={() => setSteer(-0.7, 0)}
              onPointerUp={() => setSteer(0, 0)}
              onPointerLeave={() => setSteer(0, 0)}
              className="w-9 h-9 rounded-lg bg-white/15 active:bg-white/35 flex items-center justify-center text-xs font-bold"
            >
              ▼
            </button>
            <button
              type="button"
              onPointerDown={() => setSteer(0.5, -1)}
              onPointerUp={() => setSteer(0, 0)}
              onPointerLeave={() => setSteer(0, 0)}
              className="w-9 h-9 rounded-lg bg-white/15 active:bg-white/35 flex items-center justify-center text-xs font-bold"
            >
              ▶
            </button>
          </div>
        )}

        {/* Mobile Bottom Sheet */}
        <div className={`pointer-events-auto transition-all ${cardSurface}`}>
          <button
            type="button"
            onClick={() => setMobileExpanded((prev) => !prev)}
            className="w-full flex items-center justify-between px-4 py-2.5 text-left cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-current/10 shrink-0">
                {activePort.code}
              </span>
              <span className="font-display text-sm font-bold truncate">
                {activePort.titles[version].name}
              </span>
            </div>
            {mobileExpanded ? (
              <ChevronDown className="w-4 h-4 shrink-0 opacity-70" />
            ) : (
              <ChevronUp className="w-4 h-4 shrink-0 opacity-70" />
            )}
          </button>

          {mobileExpanded && (
            <div className="px-4 pb-3.5 max-h-[45vh] overflow-y-auto border-t border-current/10 pt-2.5">
              <PortContentPanel
                version={version}
                activePortIndex={activePortIndex}
                onSailToPort={onSelectPort}
              />
            </div>
          )}
        </div>

        {/* Mobile Horizontal Port Pill Strip */}
        <div className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {PORTS.map((port) => {
            const active = port.index === activePortIndex;
            return (
              <button
                key={port.id}
                type="button"
                onClick={() => onSelectPort(port.index)}
                className={`px-3 py-1.5 text-[11px] font-semibold whitespace-nowrap cursor-pointer transition-all ${
                  active
                    ? isV2
                      ? 'bg-cyan-400 text-slate-950 rounded-lg'
                      : isV3
                        ? 'bg-[#d95d39] text-white rounded-xl border-2 border-slate-900'
                        : 'bg-sky-600 text-white rounded-full shadow-md'
                    : chipSurface
                }`}
              >
                {port.code} · {port.titles[version].name.split(' ')[0]}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
