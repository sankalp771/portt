import { useRef, useState } from 'react';
import { Anchor } from 'lucide-react';
import { SteerInput } from '../scene/HarborScene';
import { VersionId } from '../types/portfolio';

interface PubgMobileControlsProps {
  version: VersionId;
  heading: number;
  knots: number;
  activePortCode: string;
  steerInputRef: React.MutableRefObject<SteerInput>;
  onEngageJoystick: () => void;
  onOpenManifest: () => void;
}

const COMPASS_LABELS: Record<number, string> = {
  0: 'N',
  45: 'NE',
  90: 'E',
  135: 'SE',
  180: 'S',
  225: 'SW',
  270: 'W',
  315: 'NW',
};

export function PubgMobileControls({
  version,
  heading,
  knots,
  activePortCode,
  steerInputRef,
  onEngageJoystick,
  onOpenManifest,
}: PubgMobileControlsProps) {
  const padRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const isV2 = version === '2';
  const isV3 = version === '3';

  const maxRadius = 36;

  const updateStick = (clientX: number, clientY: number) => {
    const el = padRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnobOffset({ x: dx, y: dy });

    const normX = dx / maxRadius;
    const normY = -dy / maxRadius;
    // The stick vector is a travel direction; its length controls speed.
    steerInputRef.current.forward = normY;
    steerInputRef.current.turn = normX;
  };

  const resetStick = () => {
    draggingRef.current = false;
    setKnobOffset({ x: 0, y: 0 });
    steerInputRef.current.forward = 0;
    steerInputRef.current.turn = 0;
  };

  // Build visible compass tick window around current heading
  const ticks: { deg: number; delta: number; label: string }[] = [];
  for (let offset = -60; offset <= 60; offset += 15) {
    const snapped = Math.round((heading + offset) / 15) * 15;
    const deg = ((snapped % 360) + 360) % 360;
    const delta = snapped - (heading + offset) + offset;
    const label = COMPASS_LABELS[deg] ?? String(deg);
    ticks.push({ deg, delta, label });
  }

  return (
    <div className="md:hidden pointer-events-none fixed inset-0 z-20">
      {/* Top PUBG-Style Compass Tape */}
      <div className="absolute top-[max(54px,env(safe-area-inset-top))] left-1/2 -translate-x-1/2 w-[230px] flex flex-col items-center">
        <div
          className={`relative w-full h-6 overflow-hidden rounded-full px-3 flex items-center justify-center backdrop-blur-md border ${
            isV2
              ? 'bg-[#071324]/70 border-cyan-400/25 text-cyan-200'
              : isV3
                ? 'bg-[#fffdf8]/80 border-slate-900/40 text-slate-900'
                : 'bg-slate-900/45 border-white/35 text-white'
          }`}
        >
          <div className="relative w-full h-full flex items-center justify-center font-mono text-[10px]">
            {ticks.map((t, i) => {
              const xPct = 50 + (t.delta / 65) * 50;
              if (xPct < 4 || xPct > 96) return null;
              const isCardinal = Boolean(COMPASS_LABELS[t.deg]);
              return (
                <span
                  key={`${t.deg}-${i}`}
                  style={{ left: `${xPct}%` }}
                  className={`absolute -translate-x-1/2 whitespace-nowrap ${
                    isCardinal ? 'font-bold text-[11px]' : 'opacity-70 text-[9px]'
                  }`}
                >
                  {t.label}
                </span>
              );
            })}
          </div>
          {/* Center bearing needle */}
          <div
            className={`absolute top-0 left-1/2 -translate-x-1/2 w-0.5 h-1.5 ${
              isV2 ? 'bg-cyan-400' : isV3 ? 'bg-[#d95d39]' : 'bg-amber-300'
            }`}
          />
        </div>
        <span
          className={`mt-0.5 text-[9px] font-mono px-1.5 rounded ${
            isV2 ? 'text-cyan-300/90' : isV3 ? 'text-slate-900/80' : 'text-white/90 drop-shadow'
          }`}
        >
          {String(heading).padStart(3, '0')}° · {knots.toFixed(1)} kts
        </span>
      </div>

      {/* Hold and drag this stick to travel in the direction of the drag. */}
      <div
        ref={padRef}
        onPointerDown={(e) => {
          e.stopPropagation();
          draggingRef.current = true;
          (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
          onEngageJoystick();
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (!draggingRef.current) return;
          updateStick(e.clientX, e.clientY);
        }}
        onPointerUp={() => resetStick()}
        onPointerCancel={() => resetStick()}
        className={`pointer-events-auto absolute bottom-[calc(66px_+_env(safe-area-inset-bottom))] left-4 w-[106px] h-[106px] rounded-full flex items-center justify-center touch-none backdrop-blur-md border-2 transition-colors ${
          isV2
            ? 'bg-[#081528]/55 border-cyan-400/40 shadow-[0_0_24px_rgba(6,182,212,0.18)]'
            : isV3
              ? 'bg-[#fffdf8]/65 border-slate-900/70 shadow-[3px_3px_0px_rgba(15,23,42,0.35)]'
              : 'bg-slate-900/30 border-white/55 shadow-lg'
        }`}
        aria-label="Directional movement stick. Hold and drag in the direction you want to sail."
        data-tour-target="helm"
        title="Hold and drag toward the direction you want to sail"
      >
        {/* Crosshair guides inside pad */}
        <div className="absolute inset-3 rounded-full border border-current/15 pointer-events-none" />
        <span className="absolute top-1.5 text-[8px] font-mono opacity-70 text-white pointer-events-none">UP</span>
        <span className="absolute bottom-1.5 text-[8px] font-mono opacity-70 text-white pointer-events-none">DOWN</span>

        {/* Draggable Thumb Knob */}
        <div
          style={{ transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)` }}
          className={`w-11 h-11 rounded-full flex items-center justify-center shadow-lg transition-transform duration-75 ${
            isV2
              ? 'bg-cyan-400 text-slate-950 border-2 border-cyan-100'
              : isV3
                ? 'bg-[#d95d39] text-white border-2 border-slate-900'
                : 'bg-white text-sky-700 border-2 border-sky-300'
          }`}
        >
          <div className="w-3 h-3 rounded-full bg-current opacity-35" />
        </div>
      </div>

      {/* Quick access to the selected port's details. */}
      <div className="pointer-events-auto absolute bottom-[calc(68px_+_env(safe-area-inset-bottom))] right-4">
        <button
          type="button"
          onClick={onOpenManifest}
          data-tour-target="manifest"
          className={`w-14 h-14 rounded-full flex flex-col items-center justify-center text-[9px] font-bold cursor-pointer transition-transform active:scale-95 border-2 shadow-xl ${
            isV2
              ? 'bg-cyan-400 text-slate-950 border-cyan-100 shadow-[0_0_24px_rgba(34,211,238,0.45)]'
              : isV3
                ? 'bg-[#d95d39] text-white border-slate-900 shadow-[3px_3px_0px_#0f172a]'
                : 'bg-sky-600 text-white border-white'
          }`}
          aria-label="Open docked port details"
        >
          <Anchor className="w-4 h-4 mb-0.5" />
          <span>{activePortCode}</span>
        </button>
      </div>
    </div>
  );
}
