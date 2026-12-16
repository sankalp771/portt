import { useEffect, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { PORTS } from '../data/portfolio';
import { THEMES } from '../data/themes';
import { VersionId } from '../types/portfolio';
import {
  SHIP_ROUTE,
  getHeadingDegrees,
  getNearestPortIndexByPosition,
  getPortIndexForProgress,
} from './routeMath';
import { ShipModel } from './ShipModels';
import { OceanAndSky } from './OceanAndSky';
import { PortLandmarks } from './PortLandmarks';

export interface TelemetrySnapshot {
  knots: number;
  heading: number;
  progress: number;
}

export interface SteerInput {
  forward: number; // -1..1
  turn: number;    // -1..1
}

interface HarborWorldProps {
  version: VersionId;
  targetProgress: number;
  activePortIndex: number;
  freeSail: boolean;
  steerInputRef: React.MutableRefObject<SteerInput>;
  onPortChange: (index: number) => void;
  onTelemetry: (telemetry: TelemetrySnapshot) => void;
  onSelectPort: (index: number) => void;
}

function HarborWorld({
  version,
  targetProgress,
  activePortIndex,
  freeSail,
  steerInputRef,
  onPortChange,
  onTelemetry,
  onSelectPort,
}: HarborWorldProps) {
  const { camera, size } = useThree();
  const theme = THEMES[version];

  const shipGroupRef = useRef<THREE.Group>(null);
  const currentProgressRef = useRef(targetProgress);
  const speedRef = useRef(0);
  const lastReportedPortRef = useRef(activePortIndex);
  const lastTelemetryTimeRef = useRef(0);

  // Free-sail state
  const freePosRef = useRef(new THREE.Vector3(-10, 0, 16.4));
  const freeYawRef = useRef(0.2);
  const freeSpeedRef = useRef(0);
  const keysRef = useRef<Record<string, boolean>>({});

  // Sync freePos when entering freeSail
  useEffect(() => {
    if (freeSail && shipGroupRef.current) {
      freePosRef.current.copy(shipGroupRef.current.position);
      freeYawRef.current = shipGroupRef.current.rotation.y;
      freeSpeedRef.current = 0;
    }
  }, [freeSail]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.key.toLowerCase()] = false;
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  const cameraTargetVec = useRef(new THREE.Vector3(-10, 0, 16.4));
  const desiredCamPos = useRef(new THREE.Vector3());

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const ship = shipGroupRef.current;
    if (!ship) return;

    let currentYaw = ship.rotation.y;
    let knots = 0;

    if (!freeSail) {
      const prevProgress = currentProgressRef.current;
      const nextProgress = THREE.MathUtils.damp(prevProgress, targetProgress, 3.6, dt);
      currentProgressRef.current = nextProgress;

      const deltaP = (nextProgress - prevProgress) / Math.max(dt, 0.001);
      speedRef.current = deltaP;
      knots = Math.min(24, Math.abs(deltaP) * 95);

      const pos = SHIP_ROUTE.getPointAt(THREE.MathUtils.clamp(nextProgress, 0, 1));
      const tangent = SHIP_ROUTE.getTangentAt(THREE.MathUtils.clamp(nextProgress, 0, 1));
      const targetYaw = Math.atan2(tangent.x, tangent.z);

      // Shortest angle interpolation
      let yawDiff = targetYaw - ship.rotation.y;
      while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
      while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
      ship.rotation.y += yawDiff * Math.min(1, dt * 6);
      ship.position.lerp(pos, Math.min(1, dt * 12));
      currentYaw = ship.rotation.y;

      const nearPort = getPortIndexForProgress(nextProgress);
      if (nearPort !== lastReportedPortRef.current) {
        lastReportedPortRef.current = nearPort;
        onPortChange(nearPort);
      }
    } else {
      // Free-Sail physics
      const k = keysRef.current;
      const keyForward = (k['w'] || k['arrowup'] ? 1 : 0) - (k['s'] || k['arrowdown'] ? 1 : 0);
      const keyTurn = (k['a'] || k['arrowleft'] ? 1 : 0) - (k['d'] || k['arrowright'] ? 1 : 0);

      const forwardInput = THREE.MathUtils.clamp(keyForward + steerInputRef.current.forward, -1, 1);
      const turnInput = THREE.MathUtils.clamp(keyTurn + steerInputRef.current.turn, -1, 1);

      freeSpeedRef.current = THREE.MathUtils.damp(freeSpeedRef.current, forwardInput * 9.5, 4, dt);
      freeYawRef.current += turnInput * 1.9 * dt;

      const dirX = Math.sin(freeYawRef.current);
      const dirZ = Math.cos(freeYawRef.current);
      freePosRef.current.x = THREE.MathUtils.clamp(freePosRef.current.x + dirX * freeSpeedRef.current * dt, -34, 34);
      freePosRef.current.z = THREE.MathUtils.clamp(freePosRef.current.z + dirZ * freeSpeedRef.current * dt, -28, 34);

      ship.position.copy(freePosRef.current);
      ship.rotation.y = freeYawRef.current;
      currentYaw = freeYawRef.current;
      speedRef.current = freeSpeedRef.current * 0.03;
      knots = Math.abs(freeSpeedRef.current) * 1.9;

      const nearPort = getNearestPortIndexByPosition(freePosRef.current);
      if (nearPort !== lastReportedPortRef.current) {
        lastReportedPortRef.current = nearPort;
        onPortChange(nearPort);
      }
    }

    // Responsive camera follow: frame ship + dock cleanly on both mobile & laptop
    const isMobile = size.width < 768;
    const activeDock = PORTS[lastReportedPortRef.current]?.dockPosition ?? [0, 0, 0];
    const focusX = THREE.MathUtils.lerp(ship.position.x, activeDock[0], 0.28);
    const focusZ = THREE.MathUtils.lerp(ship.position.z, activeDock[2], 0.28);

    // On mobile, push target slightly down so the ship stays in the upper visual half above the drawer
    const targetY = isMobile ? -1.9 : 0.6;
    cameraTargetVec.current.lerp(new THREE.Vector3(focusX, targetY, focusZ), Math.min(1, dt * 4.2));

    const offset = isMobile ? new THREE.Vector3(10.5, 14.5, 16.5) : new THREE.Vector3(9.5, 10.5, 13.5);
    desiredCamPos.current.copy(cameraTargetVec.current).add(offset);
    camera.position.lerp(desiredCamPos.current, Math.min(1, dt * 4.2));
    camera.lookAt(cameraTargetVec.current);

    // Throttle React telemetry updates (~8fps)
    const now = clock.getElapsedTime();
    if (now - lastTelemetryTimeRef.current > 0.12) {
      lastTelemetryTimeRef.current = now;
      onTelemetry({
        knots: Math.round(knots * 10) / 10,
        heading: getHeadingDegrees(currentYaw),
        progress: currentProgressRef.current,
      });
    }
  });

  return (
    <>
      <color attach="background" args={[theme.skyColor]} />
      <fog attach="fog" args={[theme.fogColor, theme.fogNear, theme.fogFar]} />

      <ambientLight color={theme.ambientColor} intensity={theme.ambientIntensity} />
      <directionalLight
        position={theme.sunPosition}
        color={theme.sunColor}
        intensity={theme.sunIntensity}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={90}
        shadow-camera-left={-35}
        shadow-camera-right={35}
        shadow-camera-top={35}
        shadow-camera-bottom={-35}
      />
      {version === '2' && <hemisphereLight args={['#1e3a8a', '#020617', 0.65]} />}

      <OceanAndSky version={version} />
      <PortLandmarks version={version} activePortIndex={activePortIndex} onSelectPort={onSelectPort} />

      <group ref={shipGroupRef} position={[-10, 0, 16.4]}>
        <ShipModel version={version} speedRef={speedRef} />
      </group>
    </>
  );
}

export function HarborScene(props: HarborWorldProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ fov: 44, near: 0.5, far: 220, position: [0, 14, 28] }}
      className="w-full h-full touch-none"
    >
      <HarborWorld {...props} />
    </Canvas>
  );
}
