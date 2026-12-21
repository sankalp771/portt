import { useRef, useState } from 'react';
import { Anchor } from 'lucide-react';
import { SteerInput } from '../scene/HarborScene';
import { VersionId } from '../types/portfolio';

interface PubgMobileControlsProps {
  version: VersionId;
  activePortCode: string;
  touringHelm: boolean;
  steerInputRef: React.MutableRefObject<SteerInput>;
  onEngageJoystick: () => void;
  onOpenManifest: () => void;
}

export function PubgMobileControls({
  version,
  activePortCode,
  touringHelm,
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

  return (
    <div className={`md:hidden pointer-events-none fixed inset-0 ${touringHelm ? 'z-[60]' : 'z-20'}`}>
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
        className={`pointer-events-auto absolute bottom-[calc(66px_+_env(safe-area-inset-bottom))] left-4 w-[106px] h-[106px] rounded-full flex items-center justify-center touch-none border-2 border-slate-300 bg-[#07111f]/95 shadow-[0_0_0_3px_rgba(15,23,42,0.55),0_0_24px_rgba(56,189,248,0.3)] transition-colors ${touringHelm ? 'scale-110' : ''}`}
        aria-label="Directional movement stick. Hold and drag in the direction you want to sail."
        data-tour-target="helm"
        title="Hold and drag toward the direction you want to sail"
      >
        {/* Direction cues and inner guide ring */}
        <div className="pointer-events-none absolute inset-3 rounded-full border border-slate-300/55" />
        <span className="pointer-events-none absolute top-1 text-[11px] font-bold leading-none text-white">↑</span>
        <span className="pointer-events-none absolute bottom-1 text-[11px] font-bold leading-none text-white">↓</span>
        <span className="pointer-events-none absolute left-1.5 text-[11px] font-bold leading-none text-white">←</span>
        <span className="pointer-events-none absolute right-1.5 text-[11px] font-bold leading-none text-white">→</span>

        {/* Draggable Thumb Knob */}
        <div
          style={{ transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)` }}
          className="flex h-11 w-11 items-center justify-center rounded-full border-2 border-sky-200 bg-white text-sky-700 shadow-[0_2px_8px_rgba(0,0,0,0.55)] transition-transform duration-75"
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
