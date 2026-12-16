import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { PORTS } from '../data/portfolio';
import { PortDefinition, VersionId } from '../types/portfolio';

interface PortLandmarksProps {
  version: VersionId;
  activePortIndex: number;
  onSelectPort: (index: number) => void;
}

function DualLighthouseBeam({ color }: { color: string }) {
  const beamRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (beamRef.current) {
      beamRef.current.rotation.y += delta * 0.95;
    }
  });

  return (
    <group ref={beamRef} position={[0, 4.15, 0]}>
      <mesh position={[1.9, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.95, 3.8, 14, 1, true]} />
        <meshBasicMaterial color={color} transparent opacity={0.22} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[-1.9, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <coneGeometry args={[0.95, 3.8, 14, 1, true]} />
        <meshBasicMaterial color={color} transparent opacity={0.14} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

function PierWithPilings({
  position,
  width,
  length,
  woodColor,
  lampColor,
}: {
  position: [number, number, number];
  width: number;
  length: number;
  woodColor: string;
  lampColor: string;
}) {
  const halfW = width * 0.42;
  const halfL = length * 0.38;
  const pilings: [number, number][] = [
    [-halfW, halfL],
    [halfW, halfL],
    [-halfW, -halfL],
    [halfW, -halfL],
  ];

  return (
    <group position={position}>
      {/* Pier deck */}
      <mesh position={[0, 0.60, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.16, length]} />
        <meshStandardMaterial color={woodColor} roughness={0.78} />
      </mesh>
      {/* Side stringers */}
      <mesh position={[-width * 0.46, 0.70, 0]}>
        <boxGeometry args={[0.08, 0.08, length]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>
      <mesh position={[width * 0.46, 0.70, 0]}>
        <boxGeometry args={[0.08, 0.08, length]} />
        <meshStandardMaterial color="#1e293b" roughness={0.6} />
      </mesh>
      {/* Pilings into the sea */}
      {pilings.map(([px, pz], idx) => (
        <mesh key={idx} position={[px, 0.12, pz]} castShadow>
          <cylinderGeometry args={[0.08, 0.09, 1.15, 7]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
      ))}
      {/* Front dock bollards + glowing lanterns */}
      {[-halfW, halfW].map((lx, idx) => (
        <group key={idx} position={[lx, 0.72, halfL]}>
          <mesh position={[0, 0.12, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.07, 0.24, 8]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <sphereGeometry args={[0.09, 8, 8]} />
            <meshStandardMaterial color={lampColor} emissive={lampColor} emissiveIntensity={1.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function StylizedTree({
  position,
  version,
  scale = 1,
}: {
  position: [number, number, number];
  version: VersionId;
  scale?: number;
}) {
  if (version === '2') {
    // V2: Harbor floodlight pylon instead of trees
    return (
      <group position={position} scale={scale}>
        <mesh position={[0, 0.9, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.07, 1.8, 6]} />
          <meshStandardMaterial color="#475569" metalness={0.5} />
        </mesh>
        <mesh position={[0, 1.82, 0.08]}>
          <boxGeometry args={[0.32, 0.16, 0.18]} />
          <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={1.7} />
        </mesh>
      </group>
    );
  }

  const foliageColor = version === '3' ? '#588157' : '#15803d';
  const foliageTop = version === '3' ? '#84a98c' : '#22c55e';

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.38, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.1, 0.76, 6]} />
        <meshStandardMaterial color="#78350f" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.95, 0]} castShadow>
        <coneGeometry args={[0.42, 0.85, 7]} />
        <meshStandardMaterial color={foliageColor} roughness={0.75} flatShading />
      </mesh>
      <mesh position={[0, 1.38, 0]} castShadow>
        <coneGeometry args={[0.3, 0.65, 7]} />
        <meshStandardMaterial color={foliageTop} roughness={0.75} flatShading />
      </mesh>
    </group>
  );
}

function CoastalRocks({ version }: { version: VersionId }) {
  const rockColor = version === '2' ? '#334155' : version === '3' ? '#d6ccc2' : '#94a3b8';
  const rocks: { pos: [number, number, number]; scale: [number, number, number]; rot: number }[] = [
    { pos: [-3.35, 0.25, 1.35], scale: [0.55, 0.38, 0.48], rot: 0.4 },
    { pos: [3.25, 0.28, -1.65], scale: [0.62, 0.42, 0.52], rot: 1.1 },
    { pos: [-2.65, 0.22, -2.55], scale: [0.48, 0.34, 0.45], rot: 2.0 },
    { pos: [2.8, 0.24, 2.1], scale: [0.44, 0.32, 0.42], rot: 0.7 },
  ];

  return (
    <group>
      {rocks.map((r, i) => (
        <mesh key={i} position={r.pos} scale={r.scale} rotation={[0, r.rot, 0]} castShadow receiveShadow>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={rockColor} roughness={0.9} flatShading />
        </mesh>
      ))}
    </group>
  );
}

// Port 0: Departure Pier, Harbormaster Pavilion & Moored Skiff
function OriginPort({ version }: { version: VersionId }) {
  const isV1 = version === '1';
  const isV2 = version === '2';
  const woodColor = isV1 ? '#a16207' : isV2 ? '#475569' : '#d97706';
  const trimColor = isV1 ? '#0284c7' : isV2 ? '#22d3ee' : '#d95d39';
  const wallColor = isV2 ? '#1e293b' : isV1 ? '#fffbeb' : '#fef3c7';
  const lampColor = isV2 ? '#22d3ee' : '#fde047';

  const skiffRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (skiffRef.current) {
      const t = clock.getElapsedTime();
      skiffRef.current.position.y = Math.sin(t * 2.3) * 0.05;
      skiffRef.current.rotation.z = Math.sin(t * 1.6) * 0.04;
    }
  });

  return (
    <group>
      <PierWithPilings position={[0, 0, 2.75]} width={2.1} length={2.3} woodColor={woodColor} lampColor={lampColor} />

      {/* Grand Harbor Archway */}
      <group position={[0, 0.65, 1.0]}>
        <mesh position={[-1.05, 0.9, 0]} castShadow>
          <boxGeometry args={[0.26, 1.8, 0.26]} />
          <meshStandardMaterial color={wallColor} roughness={0.5} />
        </mesh>
        <mesh position={[1.05, 0.9, 0]} castShadow>
          <boxGeometry args={[0.26, 1.8, 0.26]} />
          <meshStandardMaterial color={wallColor} roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.88, 0]} castShadow>
          <boxGeometry args={[2.65, 0.34, 0.42]} />
          <meshStandardMaterial color={trimColor} roughness={0.4} />
        </mesh>
        {/* Arch crown clock/compass emblem */}
        <mesh position={[0, 2.24, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.28, 0.16, 12]} />
          <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={isV2 ? 1.1 : 0.25} />
        </mesh>
      </group>

      {/* Harbormaster Pavilion */}
      <group position={[0, 0.68, -0.95]}>
        <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.35, 1.24, 1.55]} />
          <meshStandardMaterial color={wallColor} roughness={0.55} />
        </mesh>
        {/* Glowing windows */}
        <mesh position={[0, 0.68, 0.79]}>
          <boxGeometry args={[1.6, 0.42, 0.04]} />
          <meshStandardMaterial color={lampColor} emissive={lampColor} emissiveIntensity={isV2 ? 1.5 : 0.75} />
        </mesh>
        {/* Stepped pitched roof */}
        <mesh position={[0, 1.58, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[1.75, 0.85, 4]} />
          <meshStandardMaterial color={trimColor} roughness={0.5} flatShading />
        </mesh>
        {/* Side lookout turret */}
        <mesh position={[1.35, 0.95, 0.2]} castShadow>
          <cylinderGeometry args={[0.42, 0.48, 1.9, 8]} />
          <meshStandardMaterial color={wallColor} roughness={0.55} />
        </mesh>
        <mesh position={[1.35, 2.08, 0.2]} castShadow>
          <coneGeometry args={[0.52, 0.55, 8]} />
          <meshStandardMaterial color={trimColor} roughness={0.45} />
        </mesh>
      </group>

      {/* Moored mini skiff bobbing next to pier */}
      <group ref={skiffRef} position={[-1.75, 0, 3.05]} rotation={[0, 0.25, 0]}>
        <mesh position={[0, 0.14, 0]} castShadow>
          <boxGeometry args={[0.55, 0.24, 1.15]} />
          <meshStandardMaterial color={isV2 ? '#38bdf8' : '#f97316'} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.28, 0]}>
          <boxGeometry args={[0.42, 0.08, 0.85]} />
          <meshStandardMaterial color="#fef3c7" />
        </mesh>
      </group>

      <StylizedTree position={[-2.1, 0.68, -0.5]} version={version} scale={0.95} />
      <StylizedTree position={[2.2, 0.68, -1.2]} version={version} scale={0.8} />
    </group>
  );
}

// Port 1: Animated Gantry Crane & Cargo Logistics Yard
function CargoYardPort({ version }: { version: VersionId }) {
  const isV2 = version === '2';
  const craneColor = isV2 ? '#f59e0b' : version === '3' ? '#d95d39' : '#ea580c';
  const steelColor = isV2 ? '#334155' : '#1e293b';
  const lampColor = isV2 ? '#22d3ee' : '#fde047';

  const trolleyRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (trolleyRef.current) {
      const t = clock.getElapsedTime();
      trolleyRef.current.position.x = Math.sin(t * 0.85) * 0.75;
      trolleyRef.current.position.y = Math.cos(t * 1.4) * 0.16;
    }
  });

  return (
    <group>
      <PierWithPilings
        position={[0, 0, 2.55]}
        width={2.6}
        length={1.6}
        woodColor={isV2 ? '#475569' : '#a16207'}
        lampColor={lampColor}
      />

      {/* Heavy Gantry Crane Frame */}
      <group position={[0, 0.68, 0.35]}>
        {[
          [-1.45, -0.45],
          [-1.45, 0.45],
          [1.45, -0.45],
          [1.45, 0.45],
        ].map(([x, z], i) => (
          <mesh key={i} position={[x, 1.35, z]} castShadow>
            <boxGeometry args={[0.18, 2.7, 0.18]} />
            <meshStandardMaterial color={craneColor} roughness={0.45} />
          </mesh>
        ))}
        {/* Overhead rail bridge */}
        <mesh position={[0, 2.75, 0]} castShadow>
          <boxGeometry args={[3.5, 0.24, 1.25]} />
          <meshStandardMaterial color={craneColor} roughness={0.45} />
        </mesh>
        {/* Operator cab */}
        <mesh position={[1.45, 2.35, 0.55]} castShadow>
          <boxGeometry args={[0.45, 0.45, 0.45]} />
          <meshStandardMaterial color={steelColor} />
        </mesh>
        {/* Animated moving trolley + suspended cargo crate */}
        <group ref={trolleyRef}>
          <mesh position={[0, 2.52, 0.25]}>
            <boxGeometry args={[0.5, 0.22, 0.55]} />
            <meshStandardMaterial color={steelColor} />
          </mesh>
          <mesh position={[0, 2.02, 0.25]}>
            <cylinderGeometry args={[0.03, 0.03, 0.85, 6]} />
            <meshStandardMaterial color="#94a3b8" />
          </mesh>
          <mesh position={[0, 1.45, 0.25]} castShadow>
            <boxGeometry args={[0.92, 0.52, 0.58]} />
            <meshStandardMaterial color="#0ea5e9" roughness={0.45} />
          </mesh>
        </group>
      </group>

      {/* Stacked Shipping Containers */}
      <group position={[-0.7, 0.68, -1.25]}>
        <mesh position={[-0.65, 0.32, 0]} castShadow>
          <boxGeometry args={[1.05, 0.64, 1.45]} />
          <meshStandardMaterial color="#0284c7" roughness={0.5} />
        </mesh>
        <mesh position={[0.55, 0.32, 0]} castShadow>
          <boxGeometry args={[1.05, 0.64, 1.45]} />
          <meshStandardMaterial color="#10b981" roughness={0.5} />
        </mesh>
        <mesh position={[-0.05, 0.96, 0]} castShadow>
          <boxGeometry args={[1.05, 0.64, 1.45]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.5} />
        </mesh>
      </group>

      {/* Warehouse Bay */}
      <group position={[1.45, 0.68, -1.15]}>
        <mesh position={[0, 0.58, 0]} castShadow>
          <boxGeometry args={[1.4, 1.16, 1.55]} />
          <meshStandardMaterial color={isV2 ? '#1e293b' : '#e2e8f0'} roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.22, 0]} castShadow>
          <boxGeometry args={[1.52, 0.14, 1.68]} />
          <meshStandardMaterial color={craneColor} />
        </mesh>
        <mesh position={[0, 0.45, 0.79]}>
          <boxGeometry args={[0.85, 0.75, 0.04]} />
          <meshStandardMaterial color={lampColor} emissive={lampColor} emissiveIntensity={isV2 ? 1.2 : 0.45} />
        </mesh>
      </group>

      <StylizedTree position={[-2.35, 0.68, 0.9]} version={version} scale={0.85} />
    </group>
  );
}

// Port 2: Triple-Slip Project Marina with Hovering Hologram Crystals
function ProjectsMarinaPort({ version }: { version: VersionId }) {
  const isV2 = version === '2';
  const woodColor = isV2 ? '#475569' : version === '3' ? '#d97706' : '#a16207';
  const trimColor = isV2 ? '#22d3ee' : version === '3' ? '#d95d39' : '#0284c7';
  const hallColor = isV2 ? '#1e293b' : '#ffffff';
  const accents = ['#0ea5e9', '#f59e0b', '#10b981'];

  const crystalRefs = useRef<(THREE.Mesh | null)[]>([]);
  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    crystalRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      mesh.rotation.y += delta * 1.4;
      mesh.position.y = 1.75 + Math.sin(t * 2.4 + i * 1.2) * 0.12;
    });
  });

  return (
    <group>
      {/* 3 Finger Piers with Glowing Project Crystals */}
      {[-1.55, 0, 1.55].map((xOffset, i) => (
        <group key={i} position={[xOffset, 0, 1.85]}>
          <mesh position={[0, 0.60, 0.55]} castShadow>
            <boxGeometry args={[0.68, 0.16, 2.1]} />
            <meshStandardMaterial color={woodColor} roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.12, 1.4]} castShadow>
            <cylinderGeometry args={[0.08, 0.09, 1.05, 7]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          {/* Pedestal */}
          <mesh position={[0, 1.0, 1.25]} castShadow>
            <cylinderGeometry args={[0.16, 0.22, 0.72, 8]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          {/* Hovering Rotating Project Crystal */}
          <mesh
            ref={(el) => {
              crystalRefs.current[i] = el;
            }}
            position={[0, 1.75, 1.25]}
          >
            <octahedronGeometry args={[0.28, 0]} />
            <meshStandardMaterial
              color={accents[i]}
              emissive={accents[i]}
              emissiveIntensity={isV2 ? 1.8 : 0.75}
              roughness={0.2}
              metalness={0.3}
            />
          </mesh>
        </group>
      ))}

      {/* Stepped Exhibition Terminal */}
      <group position={[0, 0.68, -0.75]}>
        <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.6, 1.3, 1.7]} />
          <meshStandardMaterial color={hallColor} roughness={0.4} />
        </mesh>
        {/* Upper glass pavilion */}
        <mesh position={[0, 1.55, -0.15]} castShadow>
          <boxGeometry args={[2.2, 0.6, 1.1]} />
          <meshStandardMaterial color={hallColor} roughness={0.35} />
        </mesh>
        {/* Glowing skylight window strip */}
        <mesh position={[0, 0.72, 0.87]}>
          <boxGeometry args={[3.0, 0.48, 0.04]} />
          <meshStandardMaterial
            color={isV2 ? '#22d3ee' : '#38bdf8'}
            emissive={isV2 ? '#06b6d4' : '#0284c7'}
            emissiveIntensity={isV2 ? 1.4 : 0.6}
          />
        </mesh>
        {/* Accent roof overhangs */}
        <mesh position={[0, 1.32, 0.1]}>
          <boxGeometry args={[3.85, 0.14, 1.95]} />
          <meshStandardMaterial color={trimColor} />
        </mesh>
        <mesh position={[0, 1.9, -0.15]}>
          <boxGeometry args={[2.45, 0.12, 1.3]} />
          <meshStandardMaterial color={trimColor} />
        </mesh>
      </group>

      <StylizedTree position={[-2.35, 0.68, -0.35]} version={version} scale={0.9} />
      <StylizedTree position={[2.35, 0.68, -0.35]} version={version} scale={0.9} />
    </group>
  );
}

// Port 3: Maritime Observatory, Rotating Radar Dish & Signal Flags
function ObservatoryPort({ version }: { version: VersionId }) {
  const isV2 = version === '2';
  const bodyColor = isV2 ? '#1e293b' : '#f8fafc';
  const trimColor = isV2 ? '#22d3ee' : version === '3' ? '#d95d39' : '#0284c7';

  const dishRef = useRef<THREE.Group>(null);
  const flagRefs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(({ clock }, delta) => {
    if (dishRef.current) {
      dishRef.current.rotation.y += delta * 0.85;
    }
    const t = clock.getElapsedTime();
    flagRefs.current.forEach((f, idx) => {
      if (f) {
        f.rotation.y = Math.sin(t * 3.2 + idx * 1.3) * 0.25;
      }
    });
  });

  return (
    <group>
      <PierWithPilings
        position={[0, 0, 2.45]}
        width={1.9}
        length={1.6}
        woodColor={isV2 ? '#475569' : '#a16207'}
        lampColor={isV2 ? '#22d3ee' : '#fde047'}
      />

      {/* Stepped Octagonal Observatory Tower */}
      <group position={[0, 0.68, -0.4]}>
        <mesh position={[0, 0.85, 0]} castShadow>
          <cylinderGeometry args={[0.92, 1.25, 1.7, 8]} />
          <meshStandardMaterial color={bodyColor} roughness={0.5} />
        </mesh>
        {/* Observation balcony ring */}
        <mesh position={[0, 1.75, 0]} castShadow>
          <cylinderGeometry args={[1.18, 1.18, 0.22, 8]} />
          <meshStandardMaterial color={trimColor} roughness={0.4} />
        </mesh>
        {/* Upper dome chamber */}
        <mesh position={[0, 2.15, 0]} castShadow>
          <cylinderGeometry args={[0.72, 0.82, 0.65, 8]} />
          <meshStandardMaterial
            color={isV2 ? '#0891b2' : '#38bdf8'}
            emissive={isV2 ? '#06b6d4' : '#0284c7'}
            emissiveIntensity={isV2 ? 1.1 : 0.35}
          />
        </mesh>
        {/* Rotating Radar Dish Assembly */}
        <group ref={dishRef} position={[0, 2.75, 0]}>
          <mesh position={[0, 0.15, 0]}>
            <cylinderGeometry args={[0.12, 0.18, 0.45, 8]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[0, 0.45, 0.15]} rotation={[0.45, 0, 0]}>
            <boxGeometry args={[0.95, 0.42, 0.1]} />
            <meshStandardMaterial color={trimColor} />
          </mesh>
        </group>
      </group>

      {/* Twin Signal Flag Masts */}
      {[-1.55, 1.55].map((x, idx) => (
        <group key={idx} position={[x, 0.68, 0.65]}>
          <mesh position={[0, 1.05, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.07, 2.1, 6]} />
            <meshStandardMaterial color="#cbd5e1" />
          </mesh>
          <mesh
            ref={(el) => {
              flagRefs.current[idx] = el;
            }}
            position={[0.32, 1.78, 0]}
          >
            <boxGeometry args={[0.62, 0.34, 0.05]} />
            <meshStandardMaterial color={idx === 0 ? '#0ea5e9' : '#f59e0b'} />
          </mesh>
        </group>
      ))}

      {/* Ascending Milestone Pillars behind tower */}
      {[-1.15, 0, 1.15].map((x, i) => (
        <mesh key={i} position={[x, 0.68 + 0.35 + i * 0.22, -1.9]} castShadow>
          <boxGeometry args={[0.48, 0.7 + i * 0.44, 0.48]} />
          <meshStandardMaterial color={i === 2 ? trimColor : bodyColor} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

// Port 4: Grand Striped Lighthouse, Keeper's Cottage & Radio Dish
function LighthousePort({ version }: { version: VersionId }) {
  const isV2 = version === '2';
  const towerWhite = isV2 ? '#1e293b' : '#f8fafc';
  const stripeColor = isV2 ? '#22d3ee' : version === '3' ? '#d95d39' : '#ef4444';
  const lampColor = isV2 ? '#22d3ee' : '#fde047';

  return (
    <group>
      <PierWithPilings
        position={[0, 0, 2.55]}
        width={2.0}
        length={1.8}
        woodColor={isV2 ? '#475569' : '#a16207'}
        lampColor={lampColor}
      />

      {/* Tall Striped Lighthouse */}
      <group position={[-0.35, 0.68, -0.35]}>
        {/* Lower stone plinth */}
        <mesh position={[0, 0.4, 0]} castShadow>
          <cylinderGeometry args={[0.92, 1.08, 0.8, 12]} />
          <meshStandardMaterial color={isV2 ? '#334155' : '#cbd5e1'} roughness={0.7} />
        </mesh>
        {/* Main tapered shaft */}
        <mesh position={[0, 1.95, 0]} castShadow>
          <cylinderGeometry args={[0.52, 0.84, 2.5, 12]} />
          <meshStandardMaterial color={towerWhite} roughness={0.45} />
        </mesh>
        {/* Two vivid stripes */}
        <mesh position={[0, 1.45, 0]}>
          <cylinderGeometry args={[0.69, 0.76, 0.55, 12]} />
          <meshStandardMaterial color={stripeColor} roughness={0.45} />
        </mesh>
        <mesh position={[0, 2.55, 0]}>
          <cylinderGeometry args={[0.56, 0.63, 0.5, 12]} />
          <meshStandardMaterial color={stripeColor} roughness={0.45} />
        </mesh>
        {/* Gallery catwalk ring */}
        <mesh position={[0, 3.25, 0]} castShadow>
          <cylinderGeometry args={[0.74, 0.74, 0.16, 12]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        {/* Lantern glass room */}
        <mesh position={[0, 3.62, 0]}>
          <cylinderGeometry args={[0.48, 0.48, 0.6, 12]} />
          <meshStandardMaterial color={lampColor} emissive={lampColor} emissiveIntensity={2.0} />
        </mesh>
        {/* Cap roof + lightning finial */}
        <mesh position={[0, 4.14, 0]} castShadow>
          <coneGeometry args={[0.64, 0.54, 12]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0, 4.55, 0]}>
          <cylinderGeometry args={[0.03, 0.04, 0.45, 6]} />
          <meshStandardMaterial color="#94a3b8" />
        </mesh>
        <DualLighthouseBeam color={lampColor} />
      </group>

      {/* Keeper's Cottage + Radio Comms Dish */}
      <group position={[1.35, 0.68, -0.55]}>
        <mesh position={[0, 0.48, 0]} castShadow>
          <boxGeometry args={[1.35, 0.96, 1.35]} />
          <meshStandardMaterial color={towerWhite} roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.5, 0.69]}>
          <boxGeometry args={[0.7, 0.35, 0.04]} />
          <meshStandardMaterial color={lampColor} emissive={lampColor} emissiveIntensity={isV2 ? 1.4 : 0.8} />
        </mesh>
        <mesh position={[0, 1.24, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[1.08, 0.62, 4]} />
          <meshStandardMaterial color={stripeColor} roughness={0.5} flatShading />
        </mesh>
        {/* Comms dish on cottage corner */}
        <mesh position={[0.45, 1.45, -0.45]} rotation={[0.5, 0.6, 0]}>
          <cylinderGeometry args={[0.35, 0.08, 0.16, 10]} />
          <meshStandardMaterial color="#e2e8f0" />
        </mesh>
      </group>

      <StylizedTree position={[-1.95, 0.68, 0.8]} version={version} scale={0.95} />
    </group>
  );
}

function PortStructures({ portIndex, version }: { portIndex: number; version: VersionId }) {
  if (portIndex === 0) return <OriginPort version={version} />;
  if (portIndex === 1) return <CargoYardPort version={version} />;
  if (portIndex === 2) return <ProjectsMarinaPort version={version} />;
  if (portIndex === 3) return <ObservatoryPort version={version} />;
  return <LighthousePort version={version} />;
}

function PortIsland({
  port,
  version,
  isActive,
  onSelect,
}: {
  port: PortDefinition;
  version: VersionId;
  isActive: boolean;
  onSelect: () => void;
}) {
  const ringRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const title = port.titles[version].name;

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (ringRef.current) {
      const pulse = isActive ? 1 + Math.sin(t * 3.5) * 0.06 : 1;
      ringRef.current.scale.setScalar(pulse);
    }
    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += delta * (isActive ? 0.5 : 0.12);
    }
  });

  const islandBaseColor = version === '1' ? '#e7d3a5' : version === '2' ? '#1e293b' : '#ede0cc';
  const topColor = version === '1' ? '#65a30d' : version === '2' ? '#334155' : '#fef3c7';
  const ringColor = version === '2' ? '#22d3ee' : version === '3' ? '#d95d39' : '#0284c7';

  return (
    <group
      position={port.dockPosition}
      rotation={[0, port.dockRotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Multi-tiered Island / Concrete Wharf Base */}
      <mesh position={[0, 0.24, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[3.55, 4.15, 0.62, version === '2' ? 6 : 10]} />
        <meshStandardMaterial color={islandBaseColor} roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, 0.56, 0]} receiveShadow>
        <cylinderGeometry args={[3.15, 3.35, 0.14, version === '2' ? 6 : 10]} />
        <meshStandardMaterial color={topColor} roughness={0.8} flatShading />
      </mesh>
      {/* Subtle stone/brass rim curb */}
      <mesh position={[0, 0.64, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.95, 3.16, version === '2' ? 6 : 10]} />
        <meshStandardMaterial color={version === '3' ? '#b45309' : version === '2' ? '#0ea5e9' : '#d6d3d1'} />
      </mesh>

      <CoastalRocks version={version} />
      <PortStructures portIndex={port.index} version={version} />

      {/* Inner Active / Hover Docking Ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]}>
        <ringGeometry args={[4.25, 4.55, 32]} />
        <meshBasicMaterial
          color={isActive ? ringColor : '#94a3b8'}
          transparent
          opacity={isActive ? 0.9 : 0.24}
          depthWrite={false}
        />
      </mesh>

      {/* Outer Segmented Rotating Compass Ring */}
      <mesh ref={outerRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <ringGeometry args={[4.75, 4.92, 12]} />
        <meshBasicMaterial
          color={isActive ? ringColor : '#cbd5e1'}
          transparent
          opacity={isActive ? 0.55 : 0.14}
          wireframe
          depthWrite={false}
        />
      </mesh>

      {/* Clickable 3D Port Tag */}
      <Html position={[0, 4.85, 0]} center distanceFactor={28} zIndexRange={[5, 1]}>
        <button
          type="button"
          onClick={onSelect}
          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide whitespace-nowrap transition-all shadow-md cursor-pointer border ${
            version === '2'
              ? isActive
                ? 'bg-cyan-500 text-slate-950 border-cyan-300 scale-105'
                : 'bg-slate-900/90 text-cyan-200 border-cyan-500/40 hover:border-cyan-300'
              : version === '3'
                ? isActive
                  ? 'bg-[#d95d39] text-white border-slate-900 scale-105'
                  : 'bg-[#fffbeb] text-slate-900 border-slate-900 hover:bg-amber-100'
                : isActive
                  ? 'bg-sky-600 text-white border-white scale-105'
                  : 'bg-white/90 text-slate-800 border-slate-200 hover:bg-white'
          }`}
        >
          <span className="opacity-70 mr-1 font-mono">{port.code}</span>
          {title}
        </button>
      </Html>
    </group>
  );
}

export function PortLandmarks({ version, activePortIndex, onSelectPort }: PortLandmarksProps) {
  return (
    <group>
      {PORTS.map((port) => (
        <PortIsland
          key={port.id}
          port={port}
          version={version}
          isActive={activePortIndex === port.index}
          onSelect={() => onSelectPort(port.index)}
        />
      ))}
    </group>
  );
}
