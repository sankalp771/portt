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
  onOpenManifest: () => void;
}

function DualLighthouseBeam({ color }: { color: string }) {
  const beamRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (beamRef.current) {
      beamRef.current.rotation.y += delta * 0.95;
    }
  });

  return (
    <group ref={beamRef} position={[0, 4.9, 0]}>
      <mesh position={[2.4, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[1.15, 4.8, 14, 1, true]} />
        <meshBasicMaterial color={color} transparent opacity={0.22} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[-2.4, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <coneGeometry args={[1.15, 4.8, 14, 1, true]} />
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
  const halfL = length * 0.4;
  const pilings: [number, number][] = [
    [-halfW, halfL],
    [halfW, halfL],
    [-halfW, 0],
    [halfW, 0],
    [-halfW, -halfL],
    [halfW, -halfL],
  ];

  return (
    <group position={position}>
      <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, 0.16, length]} />
        <meshStandardMaterial color={woodColor} roughness={0.74} />
      </mesh>
      <mesh position={[-width * 0.46, 0.72, 0]}>
        <boxGeometry args={[0.08, 0.08, length]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      <mesh position={[width * 0.46, 0.72, 0]}>
        <boxGeometry args={[0.08, 0.08, length]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      {pilings.map(([px, pz], idx) => (
        <mesh key={idx} position={[px, 0.14, pz]} castShadow>
          <cylinderGeometry args={[0.08, 0.1, 1.2, 7]} />
          <meshStandardMaterial color="#334155" roughness={0.8} />
        </mesh>
      ))}
      {[-halfW, halfW].map((lx, idx) => (
        <group key={idx} position={[lx, 0.76, halfL]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.04, 0.06, 0.44, 8]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh position={[0, 0.48, 0]}>
            <sphereGeometry args={[0.1, 8, 8]} />
            <meshStandardMaterial color={lampColor} emissive={lampColor} emissiveIntensity={1.8} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function LatticeCraneColumn({
  position,
  height,
  color,
}: {
  position: [number, number, number];
  height: number;
  color: string;
}) {
  return (
    <group position={position}>
      {[
        [-0.14, -0.14],
        [0.14, -0.14],
        [-0.14, 0.14],
        [0.14, 0.14],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, height / 2, z]} castShadow>
          <cylinderGeometry args={[0.035, 0.045, height, 6]} />
          <meshStandardMaterial color={color} roughness={0.4} metalness={0.35} />
        </mesh>
      ))}
      {/* Cross tie rings */}
      {[0.25, 0.55, 0.85].map((frac, i) => (
        <mesh key={i} position={[0, height * frac, 0]}>
          <boxGeometry args={[0.32, 0.05, 0.32]} />
          <meshStandardMaterial color={color} />
        </mesh>
      ))}
    </group>
  );
}

function PromenadeLamps({ lampColor }: { lampColor: string }) {
  const spots: [number, number][] = [
    [-2.8, 2.2],
    [2.8, 2.2],
    [-3.4, -0.6],
    [3.4, -0.6],
  ];
  return (
    <group>
      {spots.map(([x, z], i) => (
        <group key={i} position={[x, 0.68, z]}>
          <mesh position={[0, 0.42, 0]} castShadow>
            <cylinderGeometry args={[0.03, 0.045, 0.84, 6]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[0, 0.88, 0]}>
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
    return (
      <group position={position} scale={scale}>
        <mesh position={[0, 1.0, 0]} castShadow>
          <cylinderGeometry args={[0.05, 0.08, 2.0, 8]} />
          <meshStandardMaterial color="#475569" metalness={0.55} />
        </mesh>
        <mesh position={[0, 2.05, 0]}>
          <octahedronGeometry args={[0.2, 0]} />
          <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={1.8} />
        </mesh>
      </group>
    );
  }

  const foliageColor = version === '3' ? '#588157' : '#15803d';
  const foliageTop = version === '3' ? '#84a98c' : '#22c55e';

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.4, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.11, 0.8, 6]} />
        <meshStandardMaterial color="#78350f" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.02, 0]} castShadow>
        <coneGeometry args={[0.48, 0.95, 7]} />
        <meshStandardMaterial color={foliageColor} roughness={0.75} flatShading />
      </mesh>
      <mesh position={[0, 1.5, 0]} castShadow>
        <coneGeometry args={[0.34, 0.72, 7]} />
        <meshStandardMaterial color={foliageTop} roughness={0.75} flatShading />
      </mesh>
    </group>
  );
}

function CoastalHeadland({ version }: { version: VersionId }) {
  const rockColor = version === '2' ? '#273852' : version === '3' ? '#d6ccc2' : '#94a3b8';
  const rocks: { pos: [number, number, number]; scale: [number, number, number]; rot: number }[] = [
    { pos: [-4.2, 0.35, 1.4], scale: [0.75, 0.55, 0.65], rot: 0.4 },
    { pos: [4.1, 0.4, -1.8], scale: [0.85, 0.65, 0.72], rot: 1.1 },
    { pos: [-3.3, 0.45, -3.4], scale: [0.95, 0.78, 0.8], rot: 2.0 },
    { pos: [3.4, 0.35, 2.5], scale: [0.6, 0.44, 0.55], rot: 0.7 },
    { pos: [0.4, 0.55, -4.1], scale: [1.35, 0.9, 0.9], rot: 0.2 },
  ];

  return (
    <group>
      {rocks.map((r, i) => (
        <mesh key={i} position={r.pos} scale={r.scale} rotation={[0, r.rot, 0]} castShadow receiveShadow>
          <dodecahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color={rockColor} roughness={0.88} flatShading />
        </mesh>
      ))}
    </group>
  );
}

// STOP 0: Grand Suspension Gate, Floating Drydock Cradle & Harbormaster Terminal
function OriginPort({ version }: { version: VersionId }) {
  const isV2 = version === '2';
  const woodColor = isV2 ? '#475569' : version === '3' ? '#d97706' : '#a16207';
  const trimColor = isV2 ? '#22d3ee' : version === '3' ? '#d95d39' : '#0284c7';
  const wallColor = isV2 ? '#243b55' : version === '1' ? '#fffbeb' : '#fef3c7';
  const lampColor = isV2 ? '#22d3ee' : '#fde047';

  const skiffRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (skiffRef.current) {
      const t = clock.getElapsedTime();
      skiffRef.current.position.y = Math.sin(t * 2.3) * 0.06;
      skiffRef.current.rotation.z = Math.sin(t * 1.6) * 0.04;
    }
  });

  return (
    <group>
      <PierWithPilings position={[0, 0, 3.35]} width={2.3} length={2.6} woodColor={woodColor} lampColor={lampColor} />

      {/* Grand Suspension Gate with A-Frame Pylons & Stay Cables */}
      <group position={[0, 0.68, 1.35]}>
        {[-1.35, 1.35].map((x, idx) => (
          <group key={idx} position={[x, 0, 0]}>
            <mesh position={[0, 1.45, 0]} castShadow>
              <cylinderGeometry args={[0.14, 0.24, 2.9, 6]} />
              <meshStandardMaterial color={trimColor} roughness={0.4} />
            </mesh>
            {/* Stay cables */}
            <mesh position={[x > 0 ? -0.55 : 0.55, 1.75, 0]} rotation={[0, 0, x > 0 ? 0.55 : -0.55]}>
              <cylinderGeometry args={[0.025, 0.025, 1.6, 5]} />
              <meshStandardMaterial color="#cbd5e1" />
            </mesh>
          </group>
        ))}
        {/* Curved overhead gantry sign beam */}
        <mesh position={[0, 2.35, 0]} castShadow>
          <boxGeometry args={[3.2, 0.34, 0.48]} />
          <meshStandardMaterial color={isV2 ? '#0f2942' : '#1e293b'} />
        </mesh>
        <mesh position={[0, 2.35, 0.25]}>
          <boxGeometry args={[2.5, 0.14, 0.04]} />
          <meshStandardMaterial color={lampColor} emissive={lampColor} emissiveIntensity={1.6} />
        </mesh>
        {/* Glowing compass crown */}
        <mesh position={[0, 2.85, 0]}>
          <octahedronGeometry args={[0.32, 0]} />
          <meshStandardMaterial color="#f59e0b" emissive="#f59e0b" emissiveIntensity={1.2} />
        </mesh>
      </group>

      {/* Two-Wing Glass Harbormaster Terminal */}
      <group position={[-0.35, 0.68, -1.2]}>
        <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.0, 1.44, 1.75]} />
          <meshStandardMaterial color={wallColor} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.8, 0.89]}>
          <boxGeometry args={[2.4, 0.62, 0.04]} />
          <meshStandardMaterial color={lampColor} emissive={lampColor} emissiveIntensity={isV2 ? 1.4 : 0.75} />
        </mesh>
        {/* Upper deck pavilion */}
        <mesh position={[0, 1.72, -0.15]} castShadow>
          <cylinderGeometry args={[1.25, 1.55, 0.65, 8]} />
          <meshStandardMaterial color={trimColor} roughness={0.45} />
        </mesh>
        {/* Control cupola */}
        <mesh position={[0, 2.25, -0.15]} castShadow>
          <cylinderGeometry args={[0.55, 0.7, 0.48, 8]} />
          <meshStandardMaterial color={lampColor} emissive={lampColor} emissiveIntensity={0.85} />
        </mesh>
      </group>

      {/* Side Floating Drydock Cradle with Vessel Hull */}
      <group position={[2.65, 0, 2.35]} rotation={[0, -0.2, 0]}>
        <mesh position={[0, 0.28, 0]} castShadow>
          <boxGeometry args={[1.2, 0.25, 2.4]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[-0.52, 0.62, 0]} castShadow>
          <boxGeometry args={[0.16, 0.6, 2.35]} />
          <meshStandardMaterial color={trimColor} />
        </mesh>
        <mesh position={[0.52, 0.62, 0]} castShadow>
          <boxGeometry args={[0.16, 0.6, 2.35]} />
          <meshStandardMaterial color={trimColor} />
        </mesh>
        {/* Vessel inside drydock */}
        <mesh position={[0, 0.52, 0]} castShadow>
          <boxGeometry args={[0.62, 0.42, 1.7]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
        <mesh position={[0, 0.84, -0.25]} castShadow>
          <boxGeometry args={[0.45, 0.3, 0.6]} />
          <meshStandardMaterial color="#f59e0b" />
        </mesh>
      </group>

      {/* Moored Patrol Skiff */}
      <group ref={skiffRef} position={[-2.25, 0, 3.45]} rotation={[0, 0.25, 0]}>
        <mesh position={[0, 0.16, 0]} castShadow>
          <boxGeometry args={[0.62, 0.26, 1.3]} />
          <meshStandardMaterial color={isV2 ? '#38bdf8' : '#f97316'} />
        </mesh>
        <mesh position={[0, 0.34, -0.1]}>
          <boxGeometry args={[0.44, 0.22, 0.6]} />
          <meshStandardMaterial color="#fef3c7" />
        </mesh>
      </group>

      <StylizedTree position={[-2.75, 0.68, -0.9]} version={version} scale={1.1} />
      <StylizedTree position={[2.65, 0.68, -1.5]} version={version} scale={0.95} />
    </group>
  );
}

// STOP 1: Mega Container Terminal with Twin Lattice Gantry Cranes & Fuel Silos
function CargoYardPort({ version }: { version: VersionId }) {
  const isV2 = version === '2';
  const craneColor = isV2 ? '#f59e0b' : version === '3' ? '#d95d39' : '#ea580c';
  const steelColor = isV2 ? '#243b55' : '#1e293b';
  const lampColor = isV2 ? '#22d3ee' : '#fde047';

  const trolleyRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (trolleyRef.current) {
      const t = clock.getElapsedTime();
      trolleyRef.current.position.z = Math.sin(t * 0.85) * 1.15;
      trolleyRef.current.position.y = Math.cos(t * 1.35) * 0.22;
    }
  });

  return (
    <group>
      <PierWithPilings
        position={[0, 0, 3.1]}
        width={3.4}
        length={2.1}
        woodColor={isV2 ? '#475569' : '#a16207'}
        lampColor={lampColor}
      />

      {/* Towering Lattice Gantry Crane */}
      <group position={[-0.75, 0.68, 0.85]}>
        <LatticeCraneColumn position={[-1.1, 0, -0.6]} height={3.8} color={craneColor} />
        <LatticeCraneColumn position={[1.1, 0, -0.6]} height={3.8} color={craneColor} />
        <LatticeCraneColumn position={[-1.1, 0, 0.6]} height={3.8} color={craneColor} />
        <LatticeCraneColumn position={[1.1, 0, 0.6]} height={3.8} color={craneColor} />

        {/* Long cantilevered ship-to-shore boom reaching over water */}
        <mesh position={[0, 3.9, 1.35]} castShadow>
          <boxGeometry args={[2.55, 0.24, 4.9]} />
          <meshStandardMaterial color={craneColor} roughness={0.42} />
        </mesh>
        {/* Top A-frame apex + tension rods */}
        <mesh position={[0, 4.65, 0]} castShadow>
          <coneGeometry args={[1.2, 1.25, 4]} />
          <meshStandardMaterial color={craneColor} wireframe />
        </mesh>
        <mesh position={[1.25, 3.45, 0.85]} castShadow>
          <boxGeometry args={[0.52, 0.52, 0.6]} />
          <meshStandardMaterial color={lampColor} emissive={lampColor} emissiveIntensity={0.8} />
        </mesh>

        {/* Animated trolley + hoisting shipping container */}
        <group ref={trolleyRef} position={[0, 0, 1.9]}>
          <mesh position={[0, 3.65, 0]}>
            <boxGeometry args={[0.7, 0.24, 0.7]} />
            <meshStandardMaterial color={steelColor} />
          </mesh>
          <mesh position={[-0.28, 2.8, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 1.5, 5]} />
            <meshStandardMaterial color="#cbd5e1" />
          </mesh>
          <mesh position={[0.28, 2.8, 0]}>
            <cylinderGeometry args={[0.025, 0.025, 1.5, 5]} />
            <meshStandardMaterial color="#cbd5e1" />
          </mesh>
          <mesh position={[0, 1.95, 0]} castShadow>
            <boxGeometry args={[0.95, 0.56, 1.55]} />
            <meshStandardMaterial color="#0ea5e9" roughness={0.45} />
          </mesh>
        </group>
      </group>

      {/* Multi-Tiered Container Stack */}
      <group position={[-1.4, 0.68, -1.6]}>
        <mesh position={[-0.55, 0.34, 0]} castShadow>
          <boxGeometry args={[0.95, 0.68, 1.65]} />
          <meshStandardMaterial color="#0284c7" roughness={0.45} />
        </mesh>
        <mesh position={[0.55, 0.34, 0]} castShadow>
          <boxGeometry args={[0.95, 0.68, 1.65]} />
          <meshStandardMaterial color="#10b981" roughness={0.45} />
        </mesh>
        <mesh position={[-0.55, 1.02, 0]} castShadow>
          <boxGeometry args={[0.95, 0.68, 1.65]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.45} />
        </mesh>
        <mesh position={[0.55, 1.02, 0]} castShadow>
          <boxGeometry args={[0.95, 0.68, 1.65]} />
          <meshStandardMaterial color="#ef4444" roughness={0.45} />
        </mesh>
        <mesh position={[0, 1.7, 0]} castShadow>
          <boxGeometry args={[0.95, 0.68, 1.65]} />
          <meshStandardMaterial color="#06b6d4" roughness={0.45} />
        </mesh>
      </group>

      {/* Cylindrical Fuel Silos & Operations Hangar */}
      <group position={[1.9, 0.68, -1.25]}>
        {[-0.55, 0.55].map((z, idx) => (
          <group key={idx} position={[0, 0, z]}>
            <mesh position={[0, 0.85, 0]} castShadow>
              <cylinderGeometry args={[0.48, 0.48, 1.7, 14]} />
              <meshStandardMaterial color={isV2 ? '#334155' : '#e2e8f0'} roughness={0.35} metalness={0.35} />
            </mesh>
            <mesh position={[0, 1.74, 0]}>
              <sphereGeometry args={[0.48, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <meshStandardMaterial color={craneColor} />
            </mesh>
          </group>
        ))}
        {/* Connecting overhead catwalk pipe */}
        <mesh position={[0, 1.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.1, 0.1, 1.2, 8]} />
          <meshStandardMaterial color={lampColor} emissive={lampColor} emissiveIntensity={0.4} />
        </mesh>
      </group>

      <StylizedTree position={[-2.95, 0.68, 1.1]} version={version} scale={0.9} />
    </group>
  );
}

// STOP 2: Superyacht Exhibition Marina with 3 Moored Boats & Hologram Rings
function ProjectsMarinaPort({ version }: { version: VersionId }) {
  const isV2 = version === '2';
  const woodColor = isV2 ? '#475569' : version === '3' ? '#d97706' : '#a16207';
  const trimColor = isV2 ? '#22d3ee' : version === '3' ? '#d95d39' : '#0284c7';
  const hallColor = isV2 ? '#243b55' : '#ffffff';
  const accents = ['#0ea5e9', '#f59e0b', '#10b981'];

  const crystalRefs = useRef<(THREE.Mesh | null)[]>([]);
  const ringRefs = useRef<(THREE.Mesh | null)[]>([]);
  const boatRefs = useRef<(THREE.Group | null)[]>([]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    crystalRefs.current.forEach((mesh, i) => {
      if (!mesh) return;
      mesh.rotation.y += delta * 1.5;
      mesh.position.y = 2.05 + Math.sin(t * 2.4 + i * 1.2) * 0.14;
    });
    ringRefs.current.forEach((ring, i) => {
      if (!ring) return;
      ring.rotation.z += delta * (1.2 + i * 0.25);
    });
    boatRefs.current.forEach((boat, i) => {
      if (!boat) return;
      boat.position.y = Math.sin(t * 2.1 + i * 1.5) * 0.05;
      boat.rotation.z = Math.sin(t * 1.5 + i) * 0.035;
    });
  });

  return (
    <group>
      {/* 3 Finger Piers + 3 Moored Showcase Yachts + Hologram Crystals */}
      {[-1.95, 0, 1.95].map((xOffset, i) => (
        <group key={i} position={[xOffset, 0, 2.35]}>
          <mesh position={[0, 0.62, 0.7]} castShadow>
            <boxGeometry args={[0.68, 0.16, 2.65]} />
            <meshStandardMaterial color={woodColor} roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.14, 1.85]} castShadow>
            <cylinderGeometry args={[0.08, 0.09, 1.15, 7]} />
            <meshStandardMaterial color="#334155" />
          </mesh>

          {/* Moored Showcase Mini-Yacht */}
          <group
            ref={(el) => {
              boatRefs.current[i] = el;
            }}
            position={[0.72, 0, 1.1]}
          >
            <mesh position={[0, 0.18, 0]} castShadow>
              <boxGeometry args={[0.56, 0.28, 1.35]} />
              <meshStandardMaterial color="#f8fafc" />
            </mesh>
            <mesh position={[0, 0.38, -0.15]}>
              <boxGeometry args={[0.42, 0.22, 0.65]} />
              <meshStandardMaterial color={accents[i]} emissive={accents[i]} emissiveIntensity={0.4} />
            </mesh>
          </group>

          {/* Beacon Pedestal + Rotating Holo-Ring + Crystal */}
          <mesh position={[0, 1.05, 1.75]} castShadow>
            <cylinderGeometry args={[0.16, 0.22, 0.75, 8]} />
            <meshStandardMaterial color="#0f172a" />
          </mesh>
          <mesh
            ref={(el) => {
              ringRefs.current[i] = el;
            }}
            position={[0, 2.05, 1.75]}
            rotation={[Math.PI / 3, 0, 0]}
          >
            <torusGeometry args={[0.42, 0.04, 8, 24]} />
            <meshStandardMaterial color={accents[i]} emissive={accents[i]} emissiveIntensity={1.4} />
          </mesh>
          <mesh
            ref={(el) => {
              crystalRefs.current[i] = el;
            }}
            position={[0, 2.05, 1.75]}
          >
            <octahedronGeometry args={[0.26, 0]} />
            <meshStandardMaterial
              color={accents[i]}
              emissive={accents[i]}
              emissiveIntensity={isV2 ? 1.9 : 0.85}
              roughness={0.2}
              metalness={0.3}
            />
          </mesh>
        </group>
      ))}

      {/* Curved Architectural Exhibition Pavilion */}
      <group position={[0, 0.68, -1.05]}>
        <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.55, 2.75, 1.5, 12, 1, false, -Math.PI * 0.55, Math.PI * 1.1]} />
          <meshStandardMaterial color={hallColor} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.82, 0.95]}>
          <boxGeometry args={[3.4, 0.65, 0.14]} />
          <meshStandardMaterial
            color={isV2 ? '#22d3ee' : '#38bdf8'}
            emissive={isV2 ? '#06b6d4' : '#0284c7'}
            emissiveIntensity={isV2 ? 1.4 : 0.6}
          />
        </mesh>
        {/* Cantilevered halo roof */}
        <mesh position={[0, 1.62, 0]} castShadow>
          <cylinderGeometry args={[2.85, 2.65, 0.18, 16]} />
          <meshStandardMaterial color={trimColor} roughness={0.35} />
        </mesh>
        {/* Sky spire */}
        <mesh position={[0, 2.45, -0.3]} castShadow>
          <cylinderGeometry args={[0.06, 0.16, 1.6, 8]} />
          <meshStandardMaterial color="#e2e8f0" />
        </mesh>
      </group>

      <StylizedTree position={[-2.95, 0.68, -0.3]} version={version} scale={1.0} />
      <StylizedTree position={[2.95, 0.68, -0.3]} version={version} scale={1.0} />
    </group>
  );
}

// STOP 3: Soaring Space-Needle Maritime Observatory & Monument Arches
function ObservatoryPort({ version }: { version: VersionId }) {
  const isV2 = version === '2';
  const bodyColor = isV2 ? '#243b55' : '#f8fafc';
  const trimColor = isV2 ? '#22d3ee' : version === '3' ? '#d95d39' : '#0284c7';
  const lampColor = isV2 ? '#22d3ee' : '#fde047';

  const dishRef = useRef<THREE.Group>(null);
  const flagRefs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(({ clock }, delta) => {
    if (dishRef.current) {
      dishRef.current.rotation.y += delta * 0.9;
    }
    const t = clock.getElapsedTime();
    flagRefs.current.forEach((f, idx) => {
      if (f) {
        f.rotation.y = Math.sin(t * 3.4 + idx * 1.4) * 0.28;
      }
    });
  });

  return (
    <group>
      <PierWithPilings
        position={[0, 0, 3.05]}
        width={2.1}
        length={2.0}
        woodColor={isV2 ? '#475569' : '#a16207'}
        lampColor={lampColor}
      />

      {/* Soaring Tapered Maritime Space-Needle Tower */}
      <group position={[0, 0.68, -0.55]}>
        {/* 3 Slanted Buttress Legs */}
        {[0, 2.09, 4.18].map((ang, idx) => (
          <mesh
            key={idx}
            position={[Math.cos(ang) * 0.72, 1.35, Math.sin(ang) * 0.72]}
            rotation={[Math.sin(ang) * 0.24, 0, -Math.cos(ang) * 0.24]}
            castShadow
          >
            <cylinderGeometry args={[0.14, 0.24, 2.9, 8]} />
            <meshStandardMaterial color={bodyColor} roughness={0.45} />
          </mesh>
        ))}

        {/* Central Elevator Core */}
        <mesh position={[0, 1.65, 0]} castShadow>
          <cylinderGeometry args={[0.38, 0.55, 3.3, 12]} />
          <meshStandardMaterial color={trimColor} roughness={0.4} />
        </mesh>

        {/* Cantilevered Circular Sky-Deck */}
        <mesh position={[0, 3.15, 0]} castShadow>
          <cylinderGeometry args={[1.65, 1.15, 0.34, 18]} />
          <meshStandardMaterial color={bodyColor} roughness={0.35} />
        </mesh>
        <mesh position={[0, 3.42, 0]}>
          <cylinderGeometry args={[1.55, 1.55, 0.32, 18]} />
          <meshStandardMaterial
            color={lampColor}
            emissive={lampColor}
            emissiveIntensity={isV2 ? 1.35 : 0.65}
          />
        </mesh>
        <mesh position={[0, 3.68, 0]} castShadow>
          <coneGeometry args={[1.72, 0.42, 18]} />
          <meshStandardMaterial color={trimColor} />
        </mesh>

        {/* Rotating Twin-Dish Radar Array */}
        <group ref={dishRef} position={[0, 4.15, 0]}>
          <mesh position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.1, 0.16, 0.55, 8]} />
            <meshStandardMaterial color="#334155" />
          </mesh>
          <mesh position={[0.45, 0.42, 0]} rotation={[0, 0, -0.45]}>
            <cylinderGeometry args={[0.42, 0.12, 0.16, 12]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
          <mesh position={[-0.45, 0.42, 0]} rotation={[0, 0, 0.45]}>
            <cylinderGeometry args={[0.42, 0.12, 0.16, 12]} />
            <meshStandardMaterial color="#e2e8f0" />
          </mesh>
        </group>
      </group>

      {/* 3 Ascending Illuminated Milestone Pillars */}
      {[-1.45, 0, 1.45].map((x, i) => (
        <group key={i} position={[x, 0.68, -2.35]}>
          <mesh position={[0, 0.45 + i * 0.3, 0]} castShadow>
            <boxGeometry args={[0.55, 0.9 + i * 0.6, 0.55]} />
            <meshStandardMaterial color={i === 2 ? trimColor : bodyColor} roughness={0.45} />
          </mesh>
          <mesh position={[0, 0.95 + i * 0.6, 0]}>
            <sphereGeometry args={[0.16, 8, 8]} />
            <meshStandardMaterial color={lampColor} emissive={lampColor} emissiveIntensity={1.5} />
          </mesh>
        </group>
      ))}

      {/* Twin Animated Signal Flag Masts */}
      {[-2.1, 2.1].map((x, idx) => (
        <group key={idx} position={[x, 0.68, 1.15]}>
          <mesh position={[0, 1.2, 0]} castShadow>
            <cylinderGeometry args={[0.05, 0.07, 2.4, 6]} />
            <meshStandardMaterial color="#cbd5e1" />
          </mesh>
          <mesh
            ref={(el) => {
              flagRefs.current[idx] = el;
            }}
            position={[0.36, 2.05, 0]}
          >
            <boxGeometry args={[0.7, 0.38, 0.05]} />
            <meshStandardMaterial color={idx === 0 ? '#0ea5e9' : '#f59e0b'} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// STOP 4: Grand Striped Lighthouse, Rotating Harbor Wheel & Comms Radio Mast
function LighthousePort({ version }: { version: VersionId }) {
  const isV2 = version === '2';
  const towerWhite = isV2 ? '#243b55' : '#f8fafc';
  const stripeColor = isV2 ? '#22d3ee' : version === '3' ? '#d95d39' : '#ef4444';
  const lampColor = isV2 ? '#22d3ee' : '#fde047';

  const wheelRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (wheelRef.current) {
      wheelRef.current.rotation.z += delta * 0.45;
    }
  });

  return (
    <group>
      <PierWithPilings
        position={[0, 0, 3.15]}
        width={2.2}
        length={2.1}
        woodColor={isV2 ? '#475569' : '#a16207'}
        lampColor={lampColor}
      />

      {/* Grand Striped Lighthouse on Raised Stone Plinth */}
      <group position={[-0.65, 0.68, -0.45]}>
        <mesh position={[0, 0.48, 0]} castShadow>
          <cylinderGeometry args={[1.08, 1.28, 0.96, 12]} />
          <meshStandardMaterial color={isV2 ? '#334155' : '#cbd5e1'} roughness={0.7} />
        </mesh>
        <mesh position={[0, 2.35, 0]} castShadow>
          <cylinderGeometry args={[0.54, 0.94, 3.1, 14]} />
          <meshStandardMaterial color={towerWhite} roughness={0.42} />
        </mesh>
        <mesh position={[0, 1.65, 0]}>
          <cylinderGeometry args={[0.76, 0.85, 0.65, 14]} />
          <meshStandardMaterial color={stripeColor} roughness={0.42} />
        </mesh>
        <mesh position={[0, 3.0, 0]}>
          <cylinderGeometry args={[0.6, 0.69, 0.6, 14]} />
          <meshStandardMaterial color={stripeColor} roughness={0.42} />
        </mesh>
        {/* Gallery Catwalk */}
        <mesh position={[0, 3.92, 0]} castShadow>
          <cylinderGeometry args={[0.85, 0.85, 0.18, 14]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        {/* Lantern Room */}
        <mesh position={[0, 4.35, 0]}>
          <cylinderGeometry args={[0.54, 0.54, 0.72, 14]} />
          <meshStandardMaterial color={lampColor} emissive={lampColor} emissiveIntensity={2.1} />
        </mesh>
        <mesh position={[0, 4.92, 0]} castShadow>
          <coneGeometry args={[0.72, 0.62, 14]} />
          <meshStandardMaterial color="#0f172a" />
        </mesh>
        <DualLighthouseBeam color={lampColor} />
      </group>

      {/* Keeper's Illuminated Villa + Comms Mast */}
      <group position={[1.55, 0.68, -0.7]}>
        <mesh position={[0, 0.56, 0]} castShadow>
          <boxGeometry args={[1.65, 1.12, 1.55]} />
          <meshStandardMaterial color={towerWhite} roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.6, 0.79]}>
          <boxGeometry args={[0.95, 0.42, 0.04]} />
          <meshStandardMaterial color={lampColor} emissive={lampColor} emissiveIntensity={isV2 ? 1.5 : 0.9} />
        </mesh>
        <mesh position={[0, 1.45, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[1.3, 0.72, 4]} />
          <meshStandardMaterial color={stripeColor} roughness={0.5} flatShading />
        </mesh>

        {/* Tall Lattice Radio Mast */}
        <LatticeCraneColumn position={[0.65, 1.1, -0.45]} height={2.4} color="#cbd5e1" />
        <mesh position={[0.65, 3.65, -0.45]}>
          <sphereGeometry args={[0.14, 8, 8]} />
          <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2.2} />
        </mesh>
      </group>

      {/* Rotating Harbor Beacon Wheel on East Promenade */}
      <group position={[2.25, 0.68, 1.55]} rotation={[0, -0.45, 0]}>
        <mesh position={[-0.35, 0.75, 0]} rotation={[0, 0, -0.2]} castShadow>
          <cylinderGeometry args={[0.06, 0.08, 1.55, 6]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <mesh position={[0.35, 0.75, 0]} rotation={[0, 0, 0.2]} castShadow>
          <cylinderGeometry args={[0.06, 0.08, 1.55, 6]} />
          <meshStandardMaterial color="#334155" />
        </mesh>
        <group ref={wheelRef} position={[0, 1.35, 0]}>
          <mesh>
            <torusGeometry args={[0.72, 0.07, 8, 20]} />
            <meshStandardMaterial color={stripeColor} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const a = (i / 6) * Math.PI * 2;
            return (
              <mesh key={i} position={[Math.cos(a) * 0.72, Math.sin(a) * 0.72, 0]}>
                <sphereGeometry args={[0.11, 8, 8]} />
                <meshStandardMaterial color={lampColor} emissive={lampColor} emissiveIntensity={1.5} />
              </mesh>
            );
          })}
        </group>
      </group>

      <StylizedTree position={[-2.45, 0.68, 0.95]} version={version} scale={1.05} />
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
  onOpenManifest,
}: {
  port: PortDefinition;
  version: VersionId;
  isActive: boolean;
  onSelect: () => void;
  onOpenManifest: () => void;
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

  const islandBaseColor = version === '1' ? '#e7d3a5' : version === '2' ? '#1c2d47' : '#ede0cc';
  const topColor = version === '1' ? '#65a30d' : version === '2' ? '#2c4163' : '#fef3c7';
  const ringColor = version === '2' ? '#22d3ee' : version === '3' ? '#d95d39' : '#0284c7';
  const lampColor = version === '2' ? '#22d3ee' : '#fde047';

  return (
    <group
      position={port.dockPosition}
      rotation={[0, port.dockRotationY, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
    >
      {/* Massive Multi-Tiered Seawall & Promenade Base */}
      <mesh position={[0, 0.24, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[4.35, 5.05, 0.64, version === '2' ? 8 : 12]} />
        <meshStandardMaterial color={islandBaseColor} roughness={0.85} flatShading />
      </mesh>
      <mesh position={[0, 0.58, 0]} receiveShadow>
        <cylinderGeometry args={[3.9, 4.12, 0.14, version === '2' ? 8 : 12]} />
        <meshStandardMaterial color={topColor} roughness={0.8} flatShading />
      </mesh>
      {/* Crisp Trim Rim */}
      <mesh position={[0, 0.66, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[3.72, 3.92, version === '2' ? 8 : 12]} />
        <meshStandardMaterial
          color={version === '3' ? '#b45309' : version === '2' ? '#22d3ee' : '#f1f5f9'}
          emissive={version === '2' ? '#06b6d4' : '#000000'}
          emissiveIntensity={version === '2' ? 0.5 : 0}
        />
      </mesh>

      <CoastalHeadland version={version} />
      <PromenadeLamps lampColor={lampColor} />
      <PortStructures portIndex={port.index} version={version} />

      {/* Warm local harbor spotlight on V2 so structures pop richly */}
      {version === '2' && (
        <pointLight position={[0, 4.5, 2.5]} color="#38bdf8" intensity={6} distance={14} />
      )}

      {/* Inner Active / Hover Docking Ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]}>
        <ringGeometry args={[5.1, 5.42, 36]} />
        <meshBasicMaterial
          color={isActive ? ringColor : '#94a3b8'}
          transparent
          opacity={isActive ? 0.9 : 0.22}
          depthWrite={false}
        />
      </mesh>

      {/* Outer Rotating Radar/Compass Ring */}
      <mesh ref={outerRingRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.06, 0]}>
        <ringGeometry args={[5.62, 5.82, 16]} />
        <meshBasicMaterial
          color={isActive ? ringColor : '#cbd5e1'}
          transparent
          opacity={isActive ? 0.55 : 0.14}
          wireframe
          depthWrite={false}
        />
      </mesh>

      {/* Clickable 3D Port Tag */}
      <Html position={[0, 5.95, 0]} center distanceFactor={30} zIndexRange={[5, 1]}>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onSelect();
            onOpenManifest();
          }}
          className={`px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide whitespace-nowrap transition-all shadow-md cursor-pointer border ${
            version === '2'
              ? isActive
                ? 'bg-cyan-400 text-slate-950 border-cyan-200 scale-105'
                : 'bg-[#0b1c36]/85 text-cyan-200 border-cyan-400/40 hover:border-cyan-200 backdrop-blur-md'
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

export function PortLandmarks({ version, activePortIndex, onSelectPort, onOpenManifest }: PortLandmarksProps) {
  return (
    <group>
      {PORTS.map((port) => (
        <PortIsland
          key={port.id}
          port={port}
          version={version}
          isActive={activePortIndex === port.index}
          onSelect={() => onSelectPort(port.index)}
          onOpenManifest={onOpenManifest}
        />
      ))}
    </group>
  );
}
