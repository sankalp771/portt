import { memo, useEffect, useRef } from 'react';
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
  wrapRouteProgress,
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
  forward: number; // Mobile stick: up/down travel direction (-1..1)
  turn: number;    // Mobile stick: left/right travel direction (-1..1)
}

interface HarborWorldProps {
  version: VersionId;
  targetProgress: number;
  activePortIndex: number;
  freeSail: boolean;
  steerInputRef: React.MutableRefObject<SteerInput>;
  orbitDeltaRef: React.MutableRefObject<{ yaw: number; pitch: number; dragging: boolean }>;
  onPortChange: (index: number) => void;
  onTelemetry: (telemetry: TelemetrySnapshot) => void;
  onSelectPort: (index: number) => void;
  onOpenManifest: () => void;
}

function HarborWorld({
  version,
  targetProgress,
  activePortIndex,
  freeSail,
  steerInputRef,
  orbitDeltaRef,
  onPortChange,
  onTelemetry,
  onSelectPort,
  onOpenManifest,
}: HarborWorldProps) {
  const { camera, size } = useThree();
  const theme = THEMES[version];

  const shipGroupRef = useRef<THREE.Group>(null);
  const currentProgressRef = useRef(targetProgress);
  const speedRef = useRef(0);
  const lastReportedPortRef = useRef(activePortIndex);
  const lastTelemetryTimeRef = useRef(0);

  // Free-sail state
  const freePosRef = useRef(new THREE.Vector3(-9.2, 0, 18.2));
  const freeYawRef = useRef(0.2);
  const freeSpeedRef = useRef(0);
  const keysRef = useRef<Record<string, boolean>>({});

  // Sync freePos & yaw seamlessly whenever entering freeSail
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

  const cameraTargetVec = useRef(new THREE.Vector3(-9.2, 0, 18.2));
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

      const routeT = wrapRouteProgress(nextProgress);
      const pos = SHIP_ROUTE.getPointAt(routeT);
      const tangent = SHIP_ROUTE.getTangentAt(routeT);
      const targetYaw = Math.atan2(tangent.x, tangent.z);

      let yawDiff = targetYaw - ship.rotation.y;
      while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
      while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
      ship.rotation.y += yawDiff * Math.min(1, dt * 6);
      ship.position.lerp(pos, Math.min(1, dt * 10));
      currentYaw = ship.rotation.y;

      const nearPort = getPortIndexForProgress(nextProgress);
      if (nearPort !== lastReportedPortRef.current) {
        lastReportedPortRef.current = nearPort;
        onPortChange(nearPort);
      }
    } else {
      // Mobile stick points directly toward the desired travel direction.
      const k = keysRef.current;
      const keyForward = (k['w'] || k['arrowup'] ? 1 : 0) - (k['s'] || k['arrowdown'] ? 1 : 0);
      const keyTurn = (k['a'] || k['arrowleft'] ? 1 : 0) - (k['d'] || k['arrowright'] ? 1 : 0);

      const stickX = THREE.MathUtils.clamp(steerInputRef.current.turn, -1, 1);
      const stickY = THREE.MathUtils.clamp(steerInputRef.current.forward, -1, 1);
      const stickMagnitude = Math.min(1, Math.hypot(stickX, stickY));

      if (stickMagnitude > 0.025) {
        const cameraForward = new THREE.Vector3();
        camera.getWorldDirection(cameraForward);
        cameraForward.y = 0;
        cameraForward.normalize();

        const cameraRight = new THREE.Vector3(-cameraForward.z, 0, cameraForward.x);
        const moveDirection = cameraRight.multiplyScalar(stickX).addScaledVector(cameraForward, stickY).normalize();
        const targetYaw = Math.atan2(moveDirection.x, moveDirection.z);
        let yawDiff = targetYaw - freeYawRef.current;
        while (yawDiff > Math.PI) yawDiff -= Math.PI * 2;
        while (yawDiff < -Math.PI) yawDiff += Math.PI * 2;
        freeYawRef.current += yawDiff * Math.min(1, dt * 8);
        freeSpeedRef.current = THREE.MathUtils.damp(freeSpeedRef.current, stickMagnitude * 9.5, 7, dt);
        freePosRef.current.addScaledVector(moveDirection, freeSpeedRef.current * dt);
      } else {
        const forwardInput = THREE.MathUtils.clamp(keyForward + steerInputRef.current.forward, -1.65, 1.65);
        const turnInput = THREE.MathUtils.clamp(keyTurn + steerInputRef.current.turn, -1.35, 1.35);
        freeSpeedRef.current = THREE.MathUtils.damp(freeSpeedRef.current, forwardInput * 9.5, 4.5, dt);
        freeYawRef.current += turnInput * 2.1 * dt;
        const dirX = Math.sin(freeYawRef.current);
        const dirZ = Math.cos(freeYawRef.current);
        freePosRef.current.x += dirX * freeSpeedRef.current * dt;
        freePosRef.current.z += dirZ * freeSpeedRef.current * dt;
      }

      freePosRef.current.x = THREE.MathUtils.clamp(freePosRef.current.x, -38, 38);
      freePosRef.current.z = THREE.MathUtils.clamp(freePosRef.current.z, -32, 38);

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

    // Gently decay orbit offset only slowly if not dragging so user can inspect docks
    if (!orbitDeltaRef.current.dragging && Math.abs(knots) > 2.5) {
      orbitDeltaRef.current.yaw = THREE.MathUtils.damp(orbitDeltaRef.current.yaw, 0, 1.2, dt);
      orbitDeltaRef.current.pitch = THREE.MathUtils.damp(orbitDeltaRef.current.pitch, 0, 1.2, dt);
    }

    // Cinematic chase camera framing both ship + towering dock complex
    const isMobile = size.width < 768;
    const activeDock = PORTS[lastReportedPortRef.current]?.dockPosition ?? [0, 0, 0];
    const focusX = THREE.MathUtils.lerp(ship.position.x, activeDock[0], 0.34);
    const focusZ = THREE.MathUtils.lerp(ship.position.z, activeDock[2], 0.34);
    const focusY = isMobile ? 1.1 : 1.4;

    cameraTargetVec.current.lerp(new THREE.Vector3(focusX, focusY, focusZ), Math.min(1, dt * 4.5));

    const baseOffset = isMobile ? new THREE.Vector3(11.2, 11.8, 16.2) : new THREE.Vector3(10.5, 9.2, 14.5);
    const rotatedOffset = baseOffset.clone();
    rotatedOffset.applyAxisAngle(new THREE.Vector3(0, 1, 0), orbitDeltaRef.current.yaw);
    rotatedOffset.y = THREE.MathUtils.clamp(rotatedOffset.y + orbitDeltaRef.current.pitch * 6, 4.5, 21);

    desiredCamPos.current.copy(cameraTargetVec.current).add(rotatedOffset);
    camera.position.lerp(desiredCamPos.current, Math.min(1, dt * 4.5));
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
        shadow-camera-far={95}
        shadow-camera-left={-38}
        shadow-camera-right={38}
        shadow-camera-top={38}
        shadow-camera-bottom={-38}
      />
      {version === '2' && <hemisphereLight args={['#38bdf8', '#020617', 0.8]} />}

      <OceanAndSky version={version} />
      <PortLandmarks version={version} activePortIndex={activePortIndex} onSelectPort={onSelectPort} onOpenManifest={onOpenManifest} />

      <group ref={shipGroupRef} position={[-9.2, 0, 18.2]}>
        <ShipModel version={version} speedRef={speedRef} />
      </group>
    </>
  );
}

export const HarborScene = memo(function HarborScene(props: HarborWorldProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ fov: 44, near: 0.5, far: 240, position: [0, 14, 30] }}
      className="w-full h-full touch-none"
    >
      <HarborWorld {...props} />
    </Canvas>
  );
});

