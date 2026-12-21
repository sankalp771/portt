import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Compass, Eye, Gamepad2, Ship, Sparkles, X } from 'lucide-react';
import { PORTS } from '../data/portfolio';
import { VersionId } from '../types/portfolio';

interface HelpIntroOverlayProps {
  open: boolean;
  version: VersionId;
  activePortIndex: number;
  portSailing: boolean;
  portArrival: number;
  onClose: () => void;
  onStepChange: (step: number | null) => void;
}

const TOUR_STEPS = [
  { title: 'Pick a port', phone: 'Tap any port. The boat sails there.', desktop: 'Click any port. The boat sails there.', target: 'ports', icon: Compass },
  { title: 'Open the details', phone: 'Tap the anchor to open this port’s details.', desktop: 'Tap Open Manifest.', target: 'manifest', icon: Eye },
  { title: 'Choose how to sail', phone: 'Drag the stick to steer. Release to stop.', desktop: 'Guided: scroll the mouse wheel or use two fingers on a trackpad. Free Sail: steer with WASD or arrow keys; drag the sea to look around.', target: 'helm', icon: Gamepad2 },
  { title: 'Change the view', phone: 'Tap V1, V2, or V3 to switch the harbor look.', desktop: 'Tap V1, V2, or V3 to switch the harbor look.', target: 'themes', icon: Sparkles },
] as const;

interface Spotlight {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

export function HelpIntroOverlay({ open, version, activePortIndex, portSailing, portArrival, onClose, onStepChange }: HelpIntroOverlayProps) {
  const [started, setStarted] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [spotlight, setSpotlight] = useState<Spotlight | null>(null);
  const handledArrivalRef = useRef(0);

  useEffect(() => {
    if (!open) return;
    setStarted(false);
    setStepIndex(0);
    handledArrivalRef.current = portArrival;
  }, [open]);

  useEffect(() => {
    if (!open || !started || stepIndex !== 0 || portArrival <= handledArrivalRef.current) return;
    handledArrivalRef.current = portArrival;
    setStepIndex(1);
  }, [open, portArrival, started, stepIndex]);

  useEffect(() => {
    onStepChange(open && started ? stepIndex + 1 : null);
  }, [open, onStepChange, started, stepIndex]);

  useEffect(() => {
    if (!open || !started) {
      setSpotlight(null);
      return;
    }

    const selector = `[data-tour-target="${TOUR_STEPS[stepIndex].target}"]`;
    const measureTarget = () => {
      const targets = Array.from(document.querySelectorAll<HTMLElement>(selector)).filter((element) => {
        const rect = element.getBoundingClientRect();
        const style = window.getComputedStyle(element);
        return style.display !== 'none' && style.visibility !== 'hidden' && rect.width > 0 && rect.height > 0;
      });

      if (targets.length === 0) {
        setSpotlight(null);
        return;
      }

      const rects = targets.map((target) => target.getBoundingClientRect());
      const left = Math.min(...rects.map((rect) => rect.left));
      const top = Math.min(...rects.map((rect) => rect.top));
      const right = Math.max(...rects.map((rect) => rect.right));
      const bottom = Math.max(...rects.map((rect) => rect.bottom));
      setSpotlight({
        x: left + (right - left) / 2,
        y: top + (bottom - top) / 2,
        rx: (right - left) / 2 + 24,
        ry: (bottom - top) / 2 + 20,
      });
    };

    const frame = window.requestAnimationFrame(measureTarget);
    window.addEventListener('resize', measureTarget);
    window.visualViewport?.addEventListener('resize', measureTarget);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize', measureTarget);
      window.visualViewport?.removeEventListener('resize', measureTarget);
    };
  }, [open, started, stepIndex]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowLeft' && started) setStepIndex((index) => Math.max(0, index - 1));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, started]);

  if (!open) return null;

  const isV2 = version === '2';
  const isV3 = version === '3';
  const step = TOUR_STEPS[stepIndex];
  const StepIcon = step.icon;

  const panelSurface = isV2
    ? 'bg-gradient-to-br from-[#0b192e] via-[#071120] to-[#0d2238] border border-cyan-400/35 text-slate-100 shadow-[0_24px_80px_rgba(6,182,212,0.22)]'
    : isV3
      ? 'bg-[#fffdf8] border-2 border-slate-900 text-slate-900 shadow-[8px_8px_0px_#0f172a]'
      : 'bg-[#f8fcff] border border-sky-200 text-slate-950 shadow-[0_24px_80px_rgba(15,23,42,0.32)]';
  const accent = isV2 ? 'text-cyan-300' : isV3 ? 'text-[#d95d39]' : 'text-sky-700';
  const mutedText = isV2 ? 'text-slate-300' : 'text-slate-600';
  const primaryButton = isV2
    ? 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-full'
    : isV3
      ? 'bg-[#d95d39] hover:bg-[#c54d2b] text-white rounded-xl border-2 border-slate-900'
      : 'bg-sky-700 hover:bg-sky-800 text-white rounded-full';

  const maskImage = spotlight
    ? `radial-gradient(ellipse ${spotlight.rx}px ${spotlight.ry}px at ${spotlight.x}px ${spotlight.y}px, transparent 0%, transparent 88%, black 100%)`
    : 'none';

  return (
    <div
      className={`fixed inset-0 ${started ? 'pointer-events-none z-40' : 'z-50 flex items-center justify-center overflow-y-auto bg-slate-950/75 px-3 py-3 backdrop-blur-md sm:px-5 sm:py-6'}`}
    >
      {started && !portSailing && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-0 bg-slate-950/45 backdrop-blur-md ${stepIndex === 2 ? 'hidden md:block' : ''}`}
          style={{ maskImage, WebkitMaskImage: maskImage }}
        />
      )}

      {portSailing ? (
        <div className="pointer-events-none fixed left-1/2 top-[max(4.5rem,10vh)] z-[70] -translate-x-1/2 rounded-full border border-white/30 bg-slate-950/75 px-4 py-2 text-xs font-semibold text-white shadow-lg backdrop-blur-sm" role="status">
          Sailing to {PORTS[Math.max(0, Math.min(PORTS.length - 1, activePortIndex))]?.code ?? 'your port'}…
        </div>
      ) : <section
        role="dialog"
        aria-modal={!started}
        aria-labelledby="tour-title"
        className={`${started ? 'pointer-events-auto fixed left-1/2 top-[max(4.5rem,10vh)] z-[70] max-h-[78dvh] w-[calc(100%-1.5rem)] -translate-x-1/2 sm:w-full' : 'pointer-events-auto relative my-auto max-h-[calc(100dvh-1.5rem)] w-full'} flex max-w-sm flex-col overflow-hidden rounded-3xl transition-all ${panelSurface}`}
      >
        <header className="flex shrink-0 items-center justify-between border-b border-current/10 px-4 py-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${isV2 ? 'bg-cyan-400/15' : isV3 ? 'bg-amber-100' : 'bg-sky-100'}`}>
              {started ? <StepIcon className={`h-5 w-5 ${accent}`} /> : <Ship className={`h-5 w-5 ${accent}`} />}
            </div>
            <div className="min-w-0">
              <div className={`truncate text-[10px] font-mono uppercase tracking-[0.16em] ${accent}`}>Portfolio at Sea</div>
              <div className={`text-[11px] ${mutedText}`}>{started ? `Step ${stepIndex + 1} of ${TOUR_STEPS.length}` : 'Quick first-time help'}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close help"
            className={`ml-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${isV2 ? 'hover:bg-white/10' : 'hover:bg-slate-200/70'}`}
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="min-h-0 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5">
          {!started ? (
            <div className="py-1">
              <div className={`mb-1 inline-flex items-center gap-1.5 text-xs font-semibold ${accent}`}>
                <Sparkles className="h-4 w-4" /> Welcome aboard
              </div>
              <h1 id="tour-title" className="font-display text-2xl font-bold leading-tight">Explore the harbor.</h1>
              <p className={`mt-1.5 text-sm leading-relaxed ${mutedText}`}>Four quick tips show you where to tap.</p>
            </div>
          ) : (
            <div key={stepIndex} className="animate-fadeIn py-1">
              <h1 id="tour-title" className="font-display text-2xl font-bold leading-tight">{step.title}</h1>
              <div className={`mt-3 flex items-center gap-3 rounded-2xl border p-3.5 ${isV2 ? 'bg-slate-900/70 border-cyan-400/20' : isV3 ? 'bg-amber-50 border-slate-900' : 'bg-white border-sky-200'}`}>
                <StepIcon className={`h-5 w-5 shrink-0 ${accent}`} />
                <div>
                  <div className={`mb-0.5 text-[9px] font-mono uppercase tracking-wider ${accent}`}>
                    <span className="md:hidden">On your phone</span>
                    <span className="hidden md:inline">On desktop</span>
                  </div>
                  <p className="text-sm font-semibold leading-snug md:hidden">{step.phone}</p>
                  <p className="hidden text-sm font-semibold leading-snug md:block">{step.desktop}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <footer className="flex shrink-0 flex-col-reverse gap-2 border-t border-current/10 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:pb-3">
          {started ? (
            <div className="flex items-center justify-between gap-3 py-1">
              <div className="flex items-center gap-1.5" aria-label={`Step ${stepIndex + 1} of ${TOUR_STEPS.length}`}>
                {TOUR_STEPS.map((tourStep, index) => (
                  <span key={tourStep.title} className={`h-1.5 rounded-full transition-all ${index === stepIndex ? `w-6 ${isV2 ? 'bg-cyan-300' : isV3 ? 'bg-[#d95d39]' : 'bg-sky-700'}` : `w-1.5 ${isV2 ? 'bg-white/25' : 'bg-slate-300'}`}`} />
                ))}
              </div>
              <button type="button" onClick={onClose} className={`min-h-10 px-2 text-xs font-semibold ${mutedText}`}>Skip</button>
            </div>
          ) : (
            <button type="button" onClick={onClose} className={`min-h-11 px-4 text-sm font-semibold ${mutedText}`}>Skip help</button>
          )}

          <div className="flex gap-2">
            {started && stepIndex > 0 && (
              <button type="button" onClick={() => setStepIndex((index) => Math.max(0, index - 1))} className={`inline-flex min-h-11 items-center justify-center gap-1 rounded-full border border-current/15 px-4 text-sm font-semibold ${mutedText}`}>
                <ArrowLeft className="h-4 w-4" /> Back
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (!started) setStarted(true);
                else if (stepIndex < TOUR_STEPS.length - 1) setStepIndex((index) => index + 1);
                else onClose();
              }}
              className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 px-5 text-sm font-bold transition-colors sm:flex-none ${primaryButton}`}
            >
              {!started ? 'Start' : stepIndex === TOUR_STEPS.length - 1 ? 'Explore' : 'Next'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </footer>
      </section>}
    </div>
  );
}
