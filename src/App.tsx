import { memo, useCallback, useEffect, useRef, useState } from 'react';
import { HelpIntroOverlay } from './components/HelpIntroOverlay';
import { HudShell } from './components/HudShell';
import { HarborScene, SteerInput, TelemetrySnapshot } from './scene/HarborScene';
import { getPortRouteProgressNear, PORT_ROUTE_TS } from './scene/routeMath';
import { VersionId } from './types/portfolio';
import { PORTFOLIO_DATA } from './data/portfolio';

function getInitialVersion(): VersionId {
  const params = new URLSearchParams(window.location.search);
  const v = params.get('v');
  if (v === '1' || v === '2' || v === '3') return v;
  return '1';
}

const PortfolioTextLayer = memo(function PortfolioTextLayer() {
  return (
    <section className="sr-only" aria-label="Portfolio information">
      <h1>{PORTFOLIO_DATA.captainName} — {PORTFOLIO_DATA.role}</h1>
      <p>{PORTFOLIO_DATA.tagline}</p>
      <p>{PORTFOLIO_DATA.bio}</p>
      <p>{PORTFOLIO_DATA.location}</p>
      <section aria-labelledby="portfolio-skills-heading">
        <h2 id="portfolio-skills-heading">Skills</h2>
        {PORTFOLIO_DATA.skills.map((group) => (
          <section key={group.label}>
            <h3>{group.label}</h3>
            <p>{group.items.join(', ')}</p>
          </section>
        ))}
      </section>
      <section aria-labelledby="portfolio-projects-heading">
        <h2 id="portfolio-projects-heading">Selected projects</h2>
        {PORTFOLIO_DATA.projects.map((project) => (
          <article key={project.id}>
            <h3>{project.title}</h3>
            <p>{project.category} · {project.year}</p>
            <p>{project.summary}</p>
            <p>Built with: {project.stack.join(', ')}</p>
            {project.liveUrl && <p><a href={project.liveUrl}>View {project.title}</a></p>}
            {project.repoUrl && <p><a href={project.repoUrl}>Source code for {project.title}</a></p>}
          </article>
        ))}
      </section>
      <section aria-labelledby="portfolio-experience-heading">
        <h2 id="portfolio-experience-heading">Experience</h2>
        {PORTFOLIO_DATA.experience.map((experience) => (
          <article key={`${experience.role}-${experience.company}`}>
            <h3>{experience.role} at {experience.company}</h3>
            <p>{experience.period} · {experience.location}</p>
            <ul>{experience.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}</ul>
          </article>
        ))}
      </section>
      <section aria-labelledby="portfolio-contact-heading">
        <h2 id="portfolio-contact-heading">Contact</h2>
        <p><a href={`mailto:${PORTFOLIO_DATA.email}`}>{PORTFOLIO_DATA.email}</a></p>
        <p><a href={PORTFOLIO_DATA.github}>GitHub</a></p>
        <p><a href={PORTFOLIO_DATA.linkedin}>LinkedIn</a></p>
      </section>
    </section>
  );
});

export function App() {
  const [version, setVersion] = useState<VersionId>(getInitialVersion);
  const [targetProgress, setTargetProgress] = useState<number>(PORT_ROUTE_TS[0]);
  const [activePortIndex, setActivePortIndex] = useState<number>(0);
  const [freeSail, setFreeSail] = useState<boolean>(false);
  const [manifestOpen, setManifestOpen] = useState<boolean>(false);
  const [tourStep, setTourStep] = useState<number | null>(null);
  const [tourPortSailing, setTourPortSailing] = useState(false);
  const [tourPortArrival, setTourPortArrival] = useState(0);
  const [helpOpen, setHelpOpen] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('portyard_help_seen') !== '1';
    } catch {
      return true;
    }
  });

  const [telemetry, setTelemetry] = useState<TelemetrySnapshot>({
    knots: 0,
    heading: 12,
    progress: PORT_ROUTE_TS[0],
  });

  const steerInputRef = useRef<SteerInput>({ forward: 0, turn: 0 });
  const telemetryProgressRef = useRef(telemetry.progress);
  const orbitDeltaRef = useRef<{ yaw: number; pitch: number; dragging: boolean }>({
    yaw: 0,
    pitch: 0,
    dragging: false,
  });
  const dragLastRef = useRef<{ x: number; y: number } | null>(null);

  const handleCloseHelp = useCallback(() => {
    setHelpOpen(false);
    setTourStep(null);
    setTourPortSailing(false);
    try {
      sessionStorage.setItem('portyard_help_seen', '1');
    } catch {
      // ignore storage errors
    }
  }, []);

  const handleVersionChange = useCallback((v: VersionId) => {
    setVersion(v);
    const url = new URL(window.location.href);
    url.searchParams.set('v', v);
    window.history.replaceState({}, '', url.toString());
  }, []);

  const handleSelectPort = useCallback((index: number) => {
    if (helpOpen && tourStep === 1) setTourPortSailing(true);
    setFreeSail(false);
    setActivePortIndex(index);
    setTargetProgress(getPortRouteProgressNear(telemetryProgressRef.current, index));
  }, [helpOpen, tourStep]);

  const handleTelemetry = useCallback((nextTelemetry: TelemetrySnapshot) => {
    telemetryProgressRef.current = nextTelemetry.progress;
    setTelemetry(nextTelemetry);
    if (
      tourPortSailing &&
      !freeSail &&
      Math.abs(nextTelemetry.progress - targetProgress) < 0.012 &&
      nextTelemetry.knots < 1
    ) {
      setTourPortSailing(false);
      setTourPortArrival((arrival) => arrival + 1);
    }
  }, [freeSail, targetProgress, tourPortSailing]);

  const handleEngageJoystick = useCallback(() => {
    setFreeSail(true);
  }, []);

  const handleOpenManifest = useCallback(() => {
    setManifestOpen(true);
  }, []);

  // Desktop scroll-to-sail when wheeling outside scrollable modals
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (freeSail || manifestOpen || (helpOpen && tourStep !== 3)) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('.overflow-y-auto')) {
        return;
      }
      e.preventDefault();
      setTargetProgress((prev) => prev + e.deltaY * 0.00042);
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [freeSail, manifestOpen, helpOpen, tourStep]);

  // Drag anywhere on canvas to orbit camera around ship & docks
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target && target.closest('.pointer-events-auto')) return;
    if (manifestOpen || (helpOpen && tourStep === null)) return;
    orbitDeltaRef.current.dragging = true;
    dragLastRef.current = { x: e.clientX, y: e.clientY };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!orbitDeltaRef.current.dragging || !dragLastRef.current) return;
    const dx = e.clientX - dragLastRef.current.x;
    const dy = e.clientY - dragLastRef.current.y;
    dragLastRef.current = { x: e.clientX, y: e.clientY };
    orbitDeltaRef.current.yaw -= dx * 0.0055;
    orbitDeltaRef.current.pitch = Math.max(-0.85, Math.min(1.2, orbitDeltaRef.current.pitch + dy * 0.004));
  };

  const handlePointerUp = () => {
    orbitDeltaRef.current.dragging = false;
    dragLastRef.current = null;
  };

  return (
    <main
      className={`relative w-screen h-[100dvh] overflow-hidden font-sans ${tourStep ? `tour-step-${tourStep}` : ''}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      <div className="absolute inset-0">
        <HarborScene
          version={version}
          targetProgress={targetProgress}
          activePortIndex={activePortIndex}
          freeSail={freeSail}
          steerInputRef={steerInputRef}
          orbitDeltaRef={orbitDeltaRef}
          onPortChange={setActivePortIndex}
          onTelemetry={handleTelemetry}
          onSelectPort={handleSelectPort}
          onOpenManifest={handleOpenManifest}
        />
      </div>

      <HudShell
        version={version}
        onVersionChange={handleVersionChange}
        activePortIndex={activePortIndex}
        tourStep={tourStep}
        onSelectPort={handleSelectPort}
        freeSail={freeSail}
        onToggleFreeSail={() => setFreeSail((prev) => !prev)}
        onEngageJoystick={handleEngageJoystick}
        manifestOpen={manifestOpen}
        onSetManifestOpen={setManifestOpen}
        onOpenHelp={() => setHelpOpen(true)}
        telemetry={telemetry}
        steerInputRef={steerInputRef}
      />

      <HelpIntroOverlay
        open={helpOpen}
        version={version}
        activePortIndex={activePortIndex}
        portSailing={tourPortSailing}
        portArrival={tourPortArrival}
        onClose={handleCloseHelp}
        onStepChange={setTourStep}
      />

      <PortfolioTextLayer />
    </main>
  );
}

export default App;


