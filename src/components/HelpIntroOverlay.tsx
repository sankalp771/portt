import { useEffect, useState } from 'react';
import {
  Anchor,
  ArrowLeft,
  ArrowRight,
  Compass,
  Eye,
  Gamepad2,
  Move,
  Package,
  Ship,
  Sparkles,
  X,
} from 'lucide-react';
import { VersionId } from '../types/portfolio';

interface HelpIntroOverlayProps {
  open: boolean;
  version: VersionId;
  onClose: () => void;
  onStepChange: (step: number | null) => void;
}

const TOUR_STEPS = [
  {
    title: 'Pick a port',
    description: 'Each stop is a section of the portfolio: intro, skills, projects, experience, and contact.',
    mobileAction: 'Tap a port chip along the bottom edge.',
    desktopAction: 'Choose a port from the list on the right, or click its marker in the harbor.',
    result: 'The ship sails there automatically. Tap another port any time to change destinations.',
    visual: 'ports',
    icon: Compass,
  },
  {
    title: 'Open the details',
    description: 'A port is a preview. Open its manifest to read the full section and follow project or contact links.',
    mobileAction: 'Tap the port name near the top, or the round anchor button at bottom-right.',
    desktopAction: 'Select Open Manifest in the card at bottom-left.',
    result: 'Skills, project details, career history, and contact options appear in a scrollable panel.',
    visual: 'manifest',
    icon: Eye,
  },
  {
    title: 'Take the helm',
    description: 'Want to explore the water yourself? Free sailing is optional; the port chips always remain available.',
    mobileAction: 'Press and drag the left stick toward where you want to sail. Move it farther from center to go faster; release and the boat slows to a stop.',
    desktopAction: 'Turn on Free Sail and use WASD or arrow keys to steer. Drag the water to orbit the camera.',
    result: 'On a phone, drag an open area of water to orbit the camera. Tap a port chip to return to the guided route.',
    visual: 'helm',
    icon: Gamepad2,
  },
  {
    title: 'Choose a look',
    description: 'Switch between three visual versions whenever you like. Your current port stays selected.',
    mobileAction: 'Tap V1, V2, or V3 in the switcher at the top.',
    desktopAction: 'Use the V1, V2, or V3 switcher in the top bar.',
    result: 'Need these tips again? Tap Guide in the top bar.',
    visual: 'themes',
    icon: Sparkles,
  },
] as const;

export function HelpIntroOverlay({ open, version, onClose, onStepChange }: HelpIntroOverlayProps) {
  const [started, setStarted] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    if (!open) return;
    setStarted(false);
    setStepIndex(0);
  }, [open]);

  useEffect(() => {
    onStepChange(open && started ? stepIndex + 1 : null);
  }, [open, onStepChange, started, stepIndex]);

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
  const surface = isV2
    ? 'bg-slate-900/70 border-cyan-400/20'
    : isV3
      ? 'bg-amber-50 border-slate-900'
      : 'bg-white border-sky-200';
  const primaryButton = isV2
    ? 'bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-full'
    : isV3
      ? 'bg-[#d95d39] hover:bg-[#c54d2b] text-white rounded-xl border-2 border-slate-900'
      : 'bg-sky-700 hover:bg-sky-800 text-white rounded-full';

  const renderVisual = () => {
    if (step.visual === 'ports') {
      return (
        <div className="flex flex-wrap gap-1.5" aria-hidden="true">
          {['PT-01 · Intro', 'PT-02 · Skills', 'PT-03 · Work', 'PT-04 · Career', 'PT-05 · Contact'].map((port, index) => (
            <span
              key={port}
              className={`rounded-full px-2.5 py-1 text-[10px] font-semibold ${
                index === 2
                  ? isV2
                    ? 'bg-cyan-400 text-slate-950'
                    : isV3
                      ? 'bg-[#d95d39] text-white'
                      : 'bg-sky-700 text-white'
                  : isV2
                    ? 'bg-white/10 text-cyan-100'
                    : isV3
                      ? 'bg-amber-100 text-slate-800'
                      : 'bg-sky-50 text-slate-700'
              }`}
            >
              {port}
            </span>
          ))}
        </div>
      );
    }

    if (step.visual === 'manifest') {
      return (
        <div className={`flex items-center gap-3 rounded-2xl border p-3 ${surface}`} aria-hidden="true">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${isV2 ? 'bg-cyan-400/15' : isV3 ? 'bg-amber-100' : 'bg-sky-100'}`}>
            <Package className={`h-5 w-5 ${accent}`} />
          </div>
          <div className="min-w-0 flex-1">
            <div className={`text-[10px] font-mono uppercase tracking-wider ${accent}`}>Port manifest</div>
            <div className="truncate text-sm font-bold">Projects, skills &amp; contact details</div>
          </div>
          <ArrowRight className={`h-4 w-4 shrink-0 ${accent}`} />
        </div>
      );
    }

    if (step.visual === 'helm') {
      return (
        <div className="flex items-center justify-between gap-4" aria-hidden="true">
          <div className={`flex h-[68px] w-[68px] items-center justify-center rounded-full border-2 ${surface}`}>
            <div className={`tour-stick-demo flex h-9 w-9 items-center justify-center rounded-full ${isV2 ? 'bg-cyan-400 text-slate-950' : isV3 ? 'bg-[#d95d39] text-white' : 'bg-sky-700 text-white'}`}>
              <Move className="h-4 w-4" />
            </div>
          </div>
          <div className={`flex flex-1 items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-xs font-semibold ${surface}`}>
            <span className="inline-flex items-center gap-1"><Move className="h-3.5 w-3.5" /> Drag to move</span>
            <span className={`inline-flex items-center gap-1 ${accent}`}>Farther = faster</span>
          </div>
        </div>
      );
    }

    return (
      <div className={`flex items-center gap-2 rounded-2xl border p-2 ${surface}`} aria-hidden="true">
        {(['V1', 'V2', 'V3'] as const).map((label, index) => (
          <span
            key={label}
            className={`flex-1 rounded-xl px-3 py-2 text-center text-xs font-bold ${
              index === Number(version) - 1
                ? isV2
                  ? 'bg-cyan-400 text-slate-950'
                  : isV3
                    ? 'bg-[#d95d39] text-white'
                    : 'bg-sky-700 text-white'
                : isV2
                  ? 'text-cyan-100'
                  : 'text-slate-600'
            }`}
          >
            {label}
          </span>
        ))}
      </div>
    );
  };

  return (
    <div className={`fixed inset-0 flex items-center justify-center overflow-y-auto px-3 py-3 sm:px-5 sm:py-6 ${started ? 'pointer-events-none z-40 bg-slate-950/20' : 'z-50 bg-slate-950/75 backdrop-blur-md'}`}>
      <section
        role="dialog"
        aria-modal={!started}
        aria-labelledby="tour-title"
        className={`${started ? 'pointer-events-auto fixed left-1/2 top-[max(4.5rem,10vh)] z-[70] max-h-[78dvh] -translate-x-1/2' : 'pointer-events-auto relative my-auto max-h-[calc(100dvh-1.5rem)]'} flex w-full max-w-lg flex-col overflow-hidden rounded-3xl transition-all ${panelSurface} ${
          isV3 ? '' : 'border'
        }`}
      >
        <header className="flex shrink-0 items-center justify-between border-b border-current/10 px-4 py-3.5 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${isV2 ? 'bg-cyan-400/15' : isV3 ? 'bg-amber-100' : 'bg-sky-100'}`}>
              {started ? <StepIcon className={`h-5 w-5 ${accent}`} /> : <Ship className={`h-5 w-5 ${accent}`} />}
            </div>
            <div className="min-w-0">
              <div className={`truncate text-[10px] font-mono uppercase tracking-[0.16em] ${accent}`}>Your first voyage</div>
              <div className={`text-[11px] ${mutedText}`}>{started ? `Step ${stepIndex + 1} of ${TOUR_STEPS.length}` : 'A quick interactive guide'}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Skip walkthrough and close"
            className={`ml-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${isV2 ? 'hover:bg-white/10' : 'hover:bg-slate-200/70'}`}
          >
            <X className="h-5 w-5" />
          </button>
        </header>

        <div className="min-h-0 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
          {!started ? (
            <div className="py-1">
              <div className={`mb-2 inline-flex items-center gap-1.5 text-xs font-semibold ${accent}`}>
                <Sparkles className="h-4 w-4" /> Welcome aboard
              </div>
              <h1 id="tour-title" className="font-display text-2xl font-bold leading-tight sm:text-3xl">
                Your portfolio is a harbor.
              </h1>
              <p className={`mt-2 text-sm leading-relaxed ${mutedText}`}>
                Tap a port to travel, open it to see the work, and explore the harbor at your own pace. This quick tour shows you exactly where to tap.
              </p>
              <div className={`mt-4 flex items-center gap-2.5 rounded-2xl border p-3 ${surface}`}>
                <Compass className={`h-5 w-5 shrink-0 ${accent}`} />
                <p className={`text-xs leading-relaxed ${mutedText}`}>
                  Four short steps. You can skip any time, and reopen this guide from the <strong>Guide</strong> button.
                </p>
              </div>
            </div>
          ) : (
            <div key={stepIndex} className="animate-fadeIn">
              <div className="mb-1 flex items-center gap-2">
                <span className={`font-mono text-xs font-bold ${accent}`}>0{stepIndex + 1}</span>
                <span className={`h-px flex-1 ${isV2 ? 'bg-cyan-300/25' : isV3 ? 'bg-slate-300' : 'bg-sky-200'}`} />
                <span className={`text-[10px] font-mono ${mutedText}`}>{stepIndex + 1}/{TOUR_STEPS.length}</span>
              </div>
              <h1 id="tour-title" className="font-display text-2xl font-bold leading-tight sm:text-3xl">{step.title}</h1>
              <p className={`mt-1.5 text-sm leading-relaxed ${mutedText}`}>{step.description}</p>
              <p className={`mt-2 text-xs font-bold ${accent}`}>Tap the pulsing control to try it, or press Next.</p>

              <div className="mt-4">{renderVisual()}</div>

              <div className={`mt-4 rounded-2xl border p-3.5 ${surface}`}>
                <div className={`mb-1.5 flex items-center gap-2 text-xs font-bold ${accent}`}>
                  {stepIndex === 2 ? <Gamepad2 className="h-4 w-4" /> : <Anchor className="h-4 w-4" />}
                  <span className="md:hidden">On your phone</span>
                  <span className="hidden md:inline">On desktop</span>
                </div>
                <p className="text-sm font-semibold leading-snug md:hidden">{step.mobileAction}</p>
                <p className="hidden text-sm font-semibold leading-snug md:block">{step.desktopAction}</p>
              </div>

              <p className={`mt-3 flex items-start gap-2 text-xs leading-relaxed ${mutedText}`}>
                <span className={`mt-0.5 shrink-0 ${accent}`}><ArrowRight className="h-3.5 w-3.5" /></span>
                <span>{step.result}</span>
              </p>
            </div>
          )}
        </div>

        <footer className="flex shrink-0 flex-col-reverse gap-2 border-t border-current/10 px-4 py-3.5 pb-[calc(0.875rem+env(safe-area-inset-bottom))] sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:pb-4">
          {started ? (
            <div className="flex items-center justify-between gap-3 py-1">
              <div className="flex items-center justify-center gap-1.5 sm:justify-start" aria-label={`Step ${stepIndex + 1} of ${TOUR_STEPS.length}`}>
              {TOUR_STEPS.map((tourStep, index) => (
                <span key={tourStep.title} className={`h-1.5 rounded-full transition-all ${index === stepIndex ? `w-6 ${isV2 ? 'bg-cyan-300' : isV3 ? 'bg-[#d95d39]' : 'bg-sky-700'}` : `w-1.5 ${isV2 ? 'bg-white/25' : 'bg-slate-300'}`}`} />
              ))}
              </div>
              <button type="button" onClick={onClose} className={`min-h-10 px-2 text-xs font-semibold ${mutedText}`}>
                Skip tour
              </button>
            </div>
          ) : (
            <button type="button" onClick={onClose} className={`min-h-11 px-4 text-sm font-semibold ${mutedText}`}>
              Skip to harbor
            </button>
          )}

          <div className="flex gap-2">
            {started && stepIndex > 0 && (
              <button
                type="button"
                onClick={() => setStepIndex((index) => Math.max(0, index - 1))}
                className={`inline-flex min-h-11 items-center justify-center gap-1 rounded-full border border-current/15 px-4 text-sm font-semibold ${mutedText}`}
              >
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
              {!started ? 'Start the tour' : stepIndex === TOUR_STEPS.length - 1 ? 'Explore the harbor' : 'Next'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </footer>
      </section>
    </div>
  );
}
