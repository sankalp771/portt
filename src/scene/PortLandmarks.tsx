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

function LighthouseBeam({ color }: { color: string }) {
  const beamRef = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (beamRef.current) {
      beamRef.current.rotation.y += delta * 0.9;
    }
  });

  return (
    <group ref={beamRef} position={[0, 3.65, 0]}>
      <mesh position={[1.4, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.75, 2.8, 12, 1, true]} />
        <meshBasicMaterial color={color} transparent opacity={0.22} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
    </group>
  );
}

function PortStructures({ portIndex, version }: { portIndex: number; version: VersionId }) {
  const isV1 = version === '1';
  const isV2 = version === '2';

  const woodColor = isV1 ? '#a16207' : isV2 ? '#475569' : '#d97706';
  const trimColor = isV1 ? '#f8fafc' : isV2 ? '#22d3ee' : '#d95d39';

  if (portIndex === 0) {
    // Port 0: Departure Pier & Harbor Arch
    return (
      <group>
        <mesh position={[0, 0.66, 2.0]} castShadow>
          <boxGeometry args={[2.2, 0.24, 2.0]} />
          <meshStandardMaterial color={woodColor} roughness={0.75} />
        </mesh>
        {/* Welcome arch pillars */}
        <mesh position={[-1.0, 1.45, 0.2]} castShadow>
          <boxGeometry args={[0.25, 1.7, 0.25]} />
          <meshStandardMaterial color={trimColor} roughness={0.5} />
        </mesh>
        <mesh position={[1.0, 1.45, 0.2]} castShadow>
          <boxGeometry args={[0.25, 1.7, 0.25]} />
          <meshStandardMaterial color={trimColor} roughness={0.5} />
        </mesh>
        <mesh position={[0, 2.25, 0.2]} castShadow>
          <boxGeometry args={[2.4, 0.3, 0.34]} />
          <meshStandardMaterial color={isV2 ? '#0f172a' : '#1e293b'} />
        </mesh>
        {/* Harbor shed */}
        <mesh position={[0, 1.15, -1.0]} castShadow>
          <boxGeometry args={[1.8, 1.0, 1.3]} />
          <meshStandardMaterial color={isV2 ? '#1e293b' : '#fef3c7'} roughness={0.65} />
        </mesh>
        <mesh position={[0, 1.8, -1.0]} castShadow>
          <coneGeometry args={[1.4, 0.65, 4]} />
          <meshStandardMaterial color={trimColor} roughness={0.55} />
        </mesh>
      </group>
    );
  }

  if (portIndex === 1) {
    // Port 1: Cargo Yard / Skills — Gantry Crane & Stacked Crates
    return (
      <group>
        {/* Gantry crane legs */}
        <mesh position={[-1.15, 1.65, 0]} castShadow>
          <boxGeometry args={[0.22, 2.6, 0.22]} />
          <meshStandardMaterial color={isV2 ? '#f59e0b' : '#d95d39'} roughness={0.45} />
        </mesh>
        <mesh position={[1.15, 1.65, 0]} castShadow>
          <boxGeometry args={[0.22, 2.6, 0.22]} />
          <meshStandardMaterial color={isV2 ? '#f59e0b' : '#d95d39'} roughness={0.45} />
        </mesh>
        <mesh position={[0, 2.95, 0.35]} castShadow>
          <boxGeometry args={[2.8, 0.25, 1.4]} />
          <meshStandardMaterial color={isV2 ? '#f59e0b' : '#d95d39'} roughness={0.45} />
        </mesh>
        {/* Stacked cargo containers */}
        <mesh position={[-0.65, 0.9, -0.8]} castShadow>
          <boxGeometry args={[0.95, 0.6, 1.4]} />
          <meshStandardMaterial color="#0284c7" roughness={0.5} />
        </mesh>
        <mesh position={[0.55, 0.9, -0.8]} castShadow>
          <boxGeometry args={[0.95, 0.6, 1.4]} />
          <meshStandardMaterial color="#10b981" roughness={0.5} />
        </mesh>
        <mesh position={[0, 1.5, -0.8]} castShadow>
          <boxGeometry args={[0.95, 0.6, 1.4]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.5} />
        </mesh>
      </group>
    );
  }

  if (portIndex === 2) {
    // Port 2: Work Archipelago / Projects — 3 Moored Slip Piers + Glowing Beacons
    const accents = ['#0ea5e9', '#f59e0b', '#10b981'];
    return (
      <group>
        {[-1.35, 0, 1.35].map((xOffset, i) => (
          <group key={i} position={[xOffset, 0, 1.3]}>
            <mesh position={[0, 0.52, 0.5]} castShadow>
              <boxGeometry args={[0.65, 0.22, 1.8]} />
              <meshStandardMaterial color={woodColor} roughness={0.7} />
            </mesh>
            <mesh position={[0, 1.05, 1.15]} castShadow>
              <cylinderGeometry args={[0.14, 0.18, 0.85, 8]} />
              <meshStandardMaterial color="#1e293b" />
            </mesh>
            <mesh position={[0, 1.58, 1.15]}>
              <sphereGeometry args={[0.2, 10, 10]} />
              <meshStandardMaterial
                color={accents[i]}
                emissive={accents[i]}
                emissiveIntensity={isV2 ? 1.8 : 0.65}
              />
            </mesh>
          </group>
        ))}
        {/* Main terminal hall */}
        <mesh position={[0, 1.15, -0.6]} castShadow>
          <boxGeometry args={[3.1, 1.1, 1.5]} />
          <meshStandardMaterial color={isV2 ? '#1e293b' : '#ffffff'} roughness={0.45} />
        </mesh>
        <mesh position={[0, 1.75, -0.6]}>
          <boxGeometry args={[3.25, 0.14, 1.65]} />
          <meshStandardMaterial color={trimColor} />
        </mesh>
      </group>
    );
  }

  if (portIndex === 3) {
    // Port 3: Captain's Log / Experience — Maritime Tower & Signal Flags
    return (
      <group>
        <mesh position={[0, 1.35, -0.4]} castShadow>
          <cylinderGeometry args={[0.75, 1.05, 1.8, 8]} />
          <meshStandardMaterial color={isV2 ? '#334155' : '#f1f5f9'} roughness={0.55} />
        </mesh>
        <mesh position={[0, 2.45, -0.4]} castShadow>
          <cylinderGeometry args={[0.85, 0.85, 0.4, 8]} />
          <meshStandardMaterial color={trimColor} roughness={0.4} />
        </mesh>
        {/* Flag masts */}
        {[-1.2, 1.2].map((x, idx) => (
          <group key={idx} position={[x, 0.6, 0.7]}>
            <mesh position={[0, 0.9, 0]} castShadow>
              <cylinderGeometry args={[0.05, 0.06, 1.8, 6]} />
              <meshStandardMaterial color="#cbd5e1" />
            </mesh>
            <mesh position={[0.28, 1.5, 0]}>
              <boxGeometry args={[0.52, 0.3, 0.05]} />
              <meshStandardMaterial color={idx === 0 ? '#0ea5e9' : '#f59e0b'} />
            </mesh>
          </group>
        ))}
      </group>
    );
  }

  // Port 4: Signal Lighthouse / Contact
  return (
    <group>
      <mesh position={[0, 1.8, -0.3]} castShadow>
        <cylinderGeometry args={[0.52, 0.82, 2.8, 12]} />
        <meshStandardMaterial color={isV2 ? '#1e293b' : '#f8fafc'} roughness={0.45} />
      </mesh>
      {/* Red/Cyan/Brass band */}
      <mesh position={[0, 1.9, -0.3]}>
        <cylinderGeometry args={[0.64, 0.72, 0.65, 12]} />
        <meshStandardMaterial color={trimColor} roughness={0.45} />
      </mesh>
      {/* Beacon lantern */}
      <mesh position={[0, 3.45, -0.3]}>
        <cylinderGeometry args={[0.45, 0.45, 0.55, 12]} />
        <meshStandardMaterial
          color={isV2 ? '#22d3ee' : '#fef08a'}
          emissive={isV2 ? '#06b6d4' : '#facc15'}
          emissiveIntensity={1.8}
        />
      </mesh>
      <mesh position={[0, 3.9, -0.3]} castShadow>
        <coneGeometry args={[0.58, 0.48, 12]} />
        <meshStandardMaterial color="#0f172a" />
      </mesh>
      <group position={[0, 0, -0.3]}>
        <LighthouseBeam color={isV2 ? '#22d3ee' : '#fde047'} />
      </group>
    </group>
  );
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
  const title = port.titles[version].name;

  useFrame(({ clock }) => {
    if (ringRef.current) {
      const pulse = isActive ? 1 + Math.sin(clock.getElapsedTime() * 3.5) * 0.06 : 1;
      ringRef.current.scale.setScalar(pulse);
    }
  });

  const islandBaseColor = version === '1' ? '#e7d3a5' : version === '2' ? '#1e293b' : '#ede0cc';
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
      {/* Island / Concrete Wharf Base */}
      <mesh position={[0, 0.28, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[3.4, 3.9, 0.65, version === '2' ? 6 : 10]} />
        <meshStandardMaterial color={islandBaseColor} roughness={0.85} flatShading />
      </mesh>

      {/* Grass / Platform top */}
      <mesh position={[0, 0.62, 0]} receiveShadow>
        <cylinderGeometry args={[3.0, 3.15, 0.14, version === '2' ? 6 : 10]} />
        <meshStandardMaterial
          color={version === '1' ? '#65a30d' : version === '2' ? '#334155' : '#fef3c7'}
          roughness={0.8}
          flatShading
        />
      </mesh>

      <PortStructures portIndex={port.index} version={version} />

      {/* Active / Hover Docking Ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.08, 0]}>
        <ringGeometry args={[4.15, 4.45, 32]} />
        <meshBasicMaterial
          color={isActive ? ringColor : '#94a3b8'}
          transparent
          opacity={isActive ? 0.85 : 0.22}
          depthWrite={false}
        />
      </mesh>

      {/* Clickable 3D Port Tag */}
      <Html position={[0, 4.4, 0]} center distanceFactor={28} zIndexRange={[5, 1]}>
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
