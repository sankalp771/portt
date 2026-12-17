import { Anchor, Compass, Gamepad2, Mouse, Move, Sparkles, X } from 'lucide-react';
import { VersionId } from '../types/portfolio';

interface HelpIntroOverlayProps {
  open: boolean;
  version: VersionId;
  onClose: () => void;
}

export function HelpIntroOverlay({ open, version, onClose }: HelpIntroOverlayProps) {
  if (!open) return null;

  const isV2 = version === '2';
  const isV3 = version === '3';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md animate-fadeIn">
      <div
        className={`relative w-full max-w-2xl overflow-hidden p-5 sm:p-7 transition-all ${
          isV2
            ? 'bg-gradient-to-br from-[#0b192e]/95 via-[#071120]/95 to-[#0d2238]/95 border border-cyan-400/35 text-slate-100 rounded-3xl shadow-[0_24px_80px_rgba(6,182,212,0.22)]'
            : isV3
              ? 'bg-[#fffdf8] border-2 border-slate-900 text-slate-900 rounded-3xl shadow-[8px_8px_0px_#0f172a]'
              : 'bg-white/95 border border-white text-slate-900 rounded-3xl shadow-2xl'
        }`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close guide"
          className={`absolute top-4 right-4 p-2 rounded-full cursor-pointer transition-colors ${
            isV2 ? 'hover:bg-white/10 text-slate-300' : 'hover:bg-slate-100 text-slate-600'
          }`}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Cinematic Header */}
        <div className="flex items-center gap-2 mb-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono uppercase tracking-wider ${
              isV2
                ? 'bg-cyan-400/15 text-cyan-300 border border-cyan-400/30'
                : isV3
                  ? 'bg-amber-100 text-slate-900 border border-slate-900'
                  : 'bg-sky-100 text-sky-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Captain&apos;s Briefing · Controls Guide
          </span>
        </div>

        <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
          Navigate the 5-Port Portfolio
        </h2>
        <p className={`text-xs sm:text-sm mt-1.5 leading-relaxed ${isV2 ? 'text-slate-300' : 'text-slate-600'}`}>
          Sail across the bay to inspect each port. Docked manifests stay tucked away until you tap them, keeping the 3D harbor front and center.
        </p>

        {/* Controls Grid: Mobile vs Desktop */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5">
          {/* Mobile Controls */}
          <div
            className={`p-3.5 rounded-2xl border ${
              isV2
                ? 'bg-slate-900/60 border-cyan-400/20'
                : isV3
                  ? 'bg-amber-50/70 border-slate-900'
                  : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center gap-2 font-display font-bold text-sm mb-2">
              <Gamepad2 className={`w-4 h-4 ${isV2 ? 'text-cyan-400' : isV3 ? 'text-[#d95d39]' : 'text-sky-600'}`} />
              Mobile Helm Controls
            </div>
            <ul className={`space-y-1.5 text-xs ${isV2 ? 'text-slate-300' : 'text-slate-600'}`}>
              <li className="flex items-start gap-2">
                <span className="font-mono font-semibold text-current shrink-0">01.</span>
                <span>
                  <strong>Left Analog Stick:</strong> Drag the bottom-left circle to steer &amp; sail freely anywhere.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono font-semibold text-current shrink-0">02.</span>
                <span>
                  <strong>Right Boost / Dock:</strong> Hold Boost for surge speed, or tap Dock when near a port.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono font-semibold text-current shrink-0">03.</span>
                <span>
                  <strong>Top Compass &amp; Pills:</strong> Track port bearings on the tape or tap any port pill to auto-pilot.
                </span>
              </li>
            </ul>
          </div>

          {/* Desktop Controls */}
          <div
            className={`p-3.5 rounded-2xl border ${
              isV2
                ? 'bg-slate-900/60 border-cyan-400/20'
                : isV3
                  ? 'bg-amber-50/70 border-slate-900'
                  : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-center gap-2 font-display font-bold text-sm mb-2">
              <Mouse className={`w-4 h-4 ${isV2 ? 'text-cyan-400' : isV3 ? 'text-[#d95d39]' : 'text-sky-600'}`} />
              Desktop / Laptop Controls
            </div>
            <ul className={`space-y-1.5 text-xs ${isV2 ? 'text-slate-300' : 'text-slate-600'}`}>
              <li className="flex items-start gap-2">
                <span className="font-mono font-semibold text-current shrink-0">01.</span>
                <span>
                  <strong>Scroll Wheel / Trackpad:</strong> Smoothly sail forward &amp; back along the 5-port sea lane.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono font-semibold text-current shrink-0">02.</span>
                <span>
                  <strong>Drag Water:</strong> Click &amp; drag anywhere on the sea to orbit the camera around docks.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="font-mono font-semibold text-current shrink-0">03.</span>
                <span>
                  <strong>WASD / Free-Sail:</strong> Toggle Free-Sail mode or click any 3D port marker to dock.
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Quick Legend Strip */}
        <div className="flex flex-wrap items-center justify-between gap-3 mt-5 pt-4 border-t border-current/10">
          <div className={`flex items-center gap-4 text-[11px] ${isV2 ? 'text-slate-300' : 'text-slate-600'}`}>
            <span className="inline-flex items-center gap-1">
              <Compass className="w-3.5 h-3.5" /> Live Compass Bearing
            </span>
            <span className="inline-flex items-center gap-1">
              <Move className="w-3.5 h-3.5" /> 3 Visual Themes (V1–V3)
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className={`inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-bold cursor-pointer transition-all ${
              isV2
                ? 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-full shadow-[0_0_24px_rgba(34,211,238,0.4)]'
                : isV3
                  ? 'bg-[#d95d39] hover:bg-[#c54d2b] text-white rounded-xl border-2 border-slate-900 shadow-[3px_3px_0px_#0f172a]'
                  : 'bg-sky-600 hover:bg-sky-700 text-white rounded-full shadow-lg'
            }`}
          >
            <Anchor className="w-4 h-4" /> Set Sail Into Harbor
          </button>
        </div>
      </div>
    </div>
  );
}
