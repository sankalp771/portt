import { useCallback, useEffect, useRef, useState } from 'react';
import { HudShell } from './components/HudShell';
import { HarborScene, SteerInput, TelemetrySnapshot } from './scene/HarborScene';
import { PORT_ROUTE_TS } from './scene/routeMath';
import { VersionId } from './types/portfolio';

function getInitialVersion(): VersionId {
  const params = new URLSearchParams(window.location.search);
  const v = params.get('v');
  if (v === '1' || v === '2' || v === '3') return v;
  return '1';
}

export function App() {
  const [version, setVersion] = useState<VersionId>(getInitialVersion);
  const [targetProgress, setTargetProgress] = useState<number>(PORT_ROUTE_TS[0]);
  const [activePortIndex, setActivePortIndex] = useState<number>(0);
  const [freeSail, setFreeSail] = useState<boolean>(false);
  const [telemetry, setTelemetry] = useState<TelemetrySnapshot>({
    knots: 0,
    heading: 12,
    progress: PORT_ROUTE_TS[0],
  });

  const steerInputRef = useRef<SteerInput>({ forward: 0, turn: 0 });
  const touchStartYRef = useRef<number | null>(null);

  const handleVersionChange = useCallback((v: VersionId) => {
    setVersion(v);
    const url = new URL(window.location.href);
    url.searchParams.set('v', v);
    window.history.replaceState({}, '', url.toString());
  }, []);

  const handleSelectPort = useCallback((index: number) => {
    setFreeSail(false);
    setActivePortIndex(index);
    setTargetProgress(PORT_ROUTE_TS[index] ?? 0);
  }, []);

  // Scroll-to-sail when wheeling over the 3D canvas
  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (freeSail) return;
      const target = e.target as HTMLElement | null;
      if (target && target.closest('.overflow-y-auto')) {
        return;
      }
      e.preventDefault();
      setTargetProgress((prev) => Math.min(1, Math.max(0, prev + e.deltaY * 0.00042)));
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    return () => window.removeEventListener('wheel', onWheel);
  }, [freeSail]);

  // Mobile vertical swipe over the 3D canvas to sail along route
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (target && target.closest('.pointer-events-auto')) return;
    touchStartYRef.current = e.touches[0]?.clientY ?? null;
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (freeSail || touchStartYRef.current === null) return;
    const currentY = e.touches[0]?.clientY;
    if (currentY === undefined) return;
    const deltaY = touchStartYRef.current - currentY;
    touchStartYRef.current = currentY;
    setTargetProgress((prev) => Math.min(1, Math.max(0, prev + deltaY * 0.0014)));
  };

  const handleTouchEnd = () => {
    touchStartYRef.current = null;
  };

  return (
    <main
      className="relative w-screen h-[100dvh] overflow-hidden font-sans"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div className="absolute inset-0">
        <HarborScene
          version={version}
          targetProgress={targetProgress}
          activePortIndex={activePortIndex}
          freeSail={freeSail}
          steerInputRef={steerInputRef}
          onPortChange={setActivePortIndex}
          onTelemetry={setTelemetry}
          onSelectPort={handleSelectPort}
        />
      </div>

      <HudShell
        version={version}
        onVersionChange={handleVersionChange}
        activePortIndex={activePortIndex}
        onSelectPort={handleSelectPort}
        freeSail={freeSail}
        onToggleFreeSail={() => setFreeSail((prev) => !prev)}
        telemetry={telemetry}
        steerInputRef={steerInputRef}
      />
    </main>
  );
}

export default App;
