import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { VersionId } from '../types/portfolio';

interface ShipProps {
  version: VersionId;
  speedRef: React.MutableRefObject<number>;
}

function WakeRings({ speedRef, color }: { speedRef: React.MutableRefObject<number>; color: string }) {
  const ring1 = useRef<THREE.Mesh>(null);
  const ring2 = useRef<THREE.Mesh>(null);
  const vWakeL = useRef<THREE.Mesh>(null);
  const vWakeR = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const speed = Math.min(1, Math.abs(speedRef.current) * 6);
    const active = 0.2 + speed * 0.8;

    if (ring1.current) {
      const p = (t * 0.9) % 1;
      ring1.current.scale.setScalar(0.8 + p * 1.4);
      (ring1.current.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.45 * active;
    }
    if (ring2.current) {
      const p = (t * 0.9 + 0.5) % 1;
      ring2.current.scale.setScalar(0.8 + p * 1.4);
      (ring2.current.material as THREE.MeshBasicMaterial).opacity = (1 - p) * 0.45 * active;
    }
    if (vWakeL.current && vWakeR.current) {
      const wakeScale = 0.4 + speed * 1.1;
      vWakeL.current.scale.set(1, 1, wakeScale);
      vWakeR.current.scale.set(1, 1, wakeScale);
      (vWakeL.current.material as THREE.MeshBasicMaterial).opacity = 0.12 + speed * 0.35;
      (vWakeR.current.material as THREE.MeshBasicMaterial).opacity = 0.12 + speed * 0.35;
    }
  });

  return (
    <group position={[0, 0.04, 0]}>
      <mesh ref={ring1} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1.7]}>
        <ringGeometry args={[0.35, 0.52, 20]} />
        <meshBasicMaterial color={color} transparent opacity={0.35} depthWrite={false} />
      </mesh>
      <mesh ref={ring2} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -2.3]}>
        <ringGeometry args={[0.4, 0.58, 20]} />
        <meshBasicMaterial color={color} transparent opacity={0.3} depthWrite={false} />
      </mesh>
      <mesh ref={vWakeL} rotation={[-Math.PI / 2, 0, -0.28]} position={[-0.65, 0, -2.4]}>
        <planeGeometry args={[0.14, 2.2]} />
        <meshBasicMaterial color={color} transparent opacity={0.28} depthWrite={false} />
      </mesh>
      <mesh ref={vWakeR} rotation={[-Math.PI / 2, 0, 0.28]} position={[0.65, 0, -2.4]}>
        <planeGeometry args={[0.14, 2.2]} />
        <meshBasicMaterial color={color} transparent opacity={0.28} depthWrite={false} />
      </mesh>
    </group>
  );
}

function ArchipelagoShip({ speedRef }: { speedRef: React.MutableRefObject<number> }) {
  const radarRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (radarRef.current) {
      radarRef.current.rotation.y += delta * 2.4;
    }
  });

  return (
    <group>
      {/* Main white hull */}
      <mesh position={[0, 0.32, -0.1]} castShadow receiveShadow>
        <boxGeometry args={[1.35, 0.65, 3.1]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.35} />
      </mesh>
      {/* Tapered bow prism */}
      <group position={[0, 0.32, 1.98]} scale={[1, 0.48, 1]}>
        <mesh rotation={[Math.PI / 2, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[0.95, 1.15, 4]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.35} />
        </mesh>
      </group>
      {/* Navy waterline stripe */}
      <mesh position={[0, 0.14, -0.05]}>
        <boxGeometry args={[1.4, 0.16, 3.15]} />
        <meshStandardMaterial color="#0f172a" roughness={0.4} />
      </mesh>
      {/* Warm teak deck */}
      <mesh position={[0, 0.66, 0.05]} receiveShadow>
        <boxGeometry args={[1.22, 0.08, 2.95]} />
        <meshStandardMaterial color="#c2834b" roughness={0.75} />
      </mesh>
      {/* Cabin superstructure */}
      <mesh position={[0, 0.98, -0.25]} castShadow>
        <boxGeometry args={[0.96, 0.56, 1.45]} />
        <meshStandardMaterial color="#ffffff" roughness={0.3} />
      </mesh>
      {/* Cabin windshield */}
      <mesh position={[0, 1.03, 0.49]}>
        <boxGeometry args={[0.82, 0.24, 0.06]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.4} roughness={0.15} />
      </mesh>
      {/* Upper sun roof */}
      <mesh position={[0, 1.3, -0.35]} castShadow>
        <boxGeometry args={[0.88, 0.08, 1.25]} />
        <meshStandardMaterial color="#0369a1" roughness={0.4} />
      </mesh>
      {/* Mast & spinning radar */}
      <mesh position={[0, 1.68, -0.45]} castShadow>
        <cylinderGeometry args={[0.04, 0.06, 0.72, 8]} />
        <meshStandardMaterial color="#e2e8f0" metalness={0.4} roughness={0.3} />
      </mesh>
      <mesh ref={radarRef} position={[0, 2.02, -0.45]}>
        <boxGeometry args={[0.62, 0.06, 0.09]} />
        <meshStandardMaterial color="#f97316" roughness={0.4} />
      </mesh>
      {/* Stern flag pole */}
      <mesh position={[0, 1.05, -1.55]}>
        <cylinderGeometry args={[0.02, 0.02, 0.7, 6]} />
        <meshStandardMaterial color="#e2e8f0" />
      </mesh>
      <mesh position={[0, 1.28, -1.72]}>
        <boxGeometry args={[0.03, 0.22, 0.34]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.6} />
      </mesh>
      <WakeRings speedRef={speedRef} color="#e0f2fe" />
    </group>
  );
}

function PortyardFreighter({ speedRef }: { speedRef: React.MutableRefObject<number> }) {
  const radarRef = useRef<THREE.Mesh>(null);
  const containers: { pos: [number, number, number]; color: string }[] = [
    { pos: [-0.36, 0.86, 0.75], color: '#06b6d4' },
    { pos: [0.36, 0.86, 0.75], color: '#f59e0b' },
    { pos: [-0.36, 0.86, -0.05], color: '#ef4444' },
    { pos: [0.36, 0.86, -0.05], color: '#3b82f6' },
    { pos: [-0.36, 1.22, 0.35], color: '#10b981' },
    { pos: [0.36, 1.22, 0.35], color: '#0ea5e9' },
  ];

  useFrame((_, delta) => {
    if (radarRef.current) {
      radarRef.current.rotation.y += delta * 3.1;
    }
  });

  return (
    <group>
      {/* Heavy industrial hull */}
      <mesh position={[0, 0.36, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.65, 0.72, 3.6]} />
        <meshStandardMaterial color="#1e293b" metalness={0.35} roughness={0.55} />
      </mesh>
      {/* Tapered bow wedge */}
      <group position={[0, 0.36, 2.35]} scale={[1, 0.44, 1]}>
        <mesh rotation={[Math.PI / 2, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[1.16, 1.15, 4]} />
          <meshStandardMaterial color="#1e293b" metalness={0.35} roughness={0.55} />
        </mesh>
      </group>
      {/* Safety orange hull trim */}
      <mesh position={[0, 0.68, 0]}>
        <boxGeometry args={[1.7, 0.1, 3.55]} />
        <meshStandardMaterial color="#f97316" roughness={0.45} />
      </mesh>
      {/* Steel deck */}
      <mesh position={[0, 0.74, 0]} receiveShadow>
        <boxGeometry args={[1.5, 0.05, 3.45]} />
        <meshStandardMaterial color="#334155" roughness={0.8} />
      </mesh>
      {/* Stacked shipping containers */}
      {containers.map((c, idx) => (
        <mesh key={idx} position={c.pos} castShadow>
          <boxGeometry args={[0.62, 0.34, 0.72]} />
          <meshStandardMaterial color={c.color} roughness={0.5} metalness={0.2} />
        </mesh>
      ))}
      {/* Aft bridge tower */}
      <mesh position={[0, 1.25, -1.2]} castShadow>
        <boxGeometry args={[1.28, 1.0, 0.85]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.45} />
      </mesh>
      {/* Illuminated cyan bridge windows */}
      <mesh position={[0, 1.54, -0.76]}>
        <boxGeometry args={[1.12, 0.2, 0.06]} />
        <meshStandardMaterial color="#22d3ee" emissive="#06b6d4" emissiveIntensity={1.6} />
      </mesh>
      {/* Navigation lights */}
      <mesh position={[-0.78, 1.45, -1.1]}>
        <sphereGeometry args={[0.07, 8, 8]} />
        <meshStandardMaterial color="#ef4444" emissive="#ef4444" emissiveIntensity={2.2} />
      </mesh>
      <mesh position={[0.78, 1.45, -1.1]}>
        <sphereGeometry args={[0.07, 8, 8]} />
        <meshStandardMaterial color="#22c55e" emissive="#22c55e" emissiveIntensity={2.2} />
      </mesh>
      {/* Radar mast */}
      <mesh position={[0, 1.98, -1.25]}>
        <cylinderGeometry args={[0.04, 0.06, 0.55, 8]} />
        <meshStandardMaterial color="#64748b" />
      </mesh>
      <mesh ref={radarRef} position={[0, 2.26, -1.25]}>
        <boxGeometry args={[0.7, 0.06, 0.08]} />
        <meshStandardMaterial color="#22d3ee" emissive="#0891b2" emissiveIntensity={1.2} />
      </mesh>
      {/* Bow searchlight */}
      <pointLight position={[0, 1.1, 2.5]} color="#38bdf8" intensity={2.2} distance={9} />
      <WakeRings speedRef={speedRef} color="#22d3ee" />
    </group>
  );
}

function DioramaTugboat({ speedRef }: { speedRef: React.MutableRefObject<number> }) {
  const puffs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const speedBoost = 1 + Math.min(1.5, Math.abs(speedRef.current) * 6);
    puffs.current.forEach((mesh, i) => {
      if (!mesh) return;
      const phase = (t * 0.75 * speedBoost + i * 0.33) % 1;
      mesh.position.y = 2.05 + phase * 1.4;
      mesh.position.z = -0.35 - phase * 0.9;
      mesh.position.x = Math.sin(t * 2 + i) * 0.08;
      const s = 0.14 + phase * 0.28;
      mesh.scale.setScalar(s);
      (mesh.material as THREE.MeshStandardMaterial).opacity = (1 - phase) * 0.75;
    });
  });

  return (
    <group>
      {/* Chunky terracotta hull */}
      <mesh position={[0, 0.34, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.55, 0.68, 2.6]} />
        <meshStandardMaterial color="#d95d39" roughness={0.65} />
      </mesh>
      {/* Rounded bow bumper */}
      <mesh position={[0, 0.36, 1.38]} castShadow>
        <cylinderGeometry args={[0.76, 0.72, 0.68, 12]} />
        <meshStandardMaterial color="#d95d39" roughness={0.65} />
      </mesh>
      {/* Black rubber fender */}
      <mesh position={[0, 0.42, 0.15]}>
        <boxGeometry args={[1.66, 0.14, 2.85]} />
        <meshStandardMaterial color="#1f2937" roughness={0.85} />
      </mesh>
      {/* Cream deck */}
      <mesh position={[0, 0.7, 0.05]} receiveShadow>
        <boxGeometry args={[1.38, 0.08, 2.45]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.7} />
      </mesh>
      {/* Cozy wheelhouse */}
      <mesh position={[0, 1.14, 0.15]} castShadow>
        <boxGeometry args={[1.05, 0.82, 1.15]} />
        <meshStandardMaterial color="#fffbeb" roughness={0.55} />
      </mesh>
      {/* Brass roof & portholes */}
      <mesh position={[0, 1.58, 0.15]} castShadow>
        <boxGeometry args={[1.16, 0.1, 1.26]} />
        <meshStandardMaterial color="#b45309" metalness={0.45} roughness={0.4} />
      </mesh>
      <mesh position={[0, 1.24, 0.74]}>
        <boxGeometry args={[0.78, 0.26, 0.05]} />
        <meshStandardMaterial color="#1e293b" roughness={0.2} />
      </mesh>
      {/* Smokestack */}
      <mesh position={[0, 1.65, -0.35]} castShadow>
        <cylinderGeometry args={[0.18, 0.22, 0.72, 12]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} />
      </mesh>
      <mesh position={[0, 1.85, -0.35]}>
        <cylinderGeometry args={[0.2, 0.2, 0.16, 12]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.5} roughness={0.35} />
      </mesh>
      {/* Puffing smoke spheres */}
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(el) => {
            puffs.current[i] = el;
          }}
          position={[0, 2.1, -0.35]}
        >
          <sphereGeometry args={[1, 10, 10]} />
          <meshStandardMaterial color="#ffffff" transparent opacity={0.6} roughness={0.9} />
        </mesh>
      ))}
      <WakeRings speedRef={speedRef} color="#ffffff" />
    </group>
  );
}

export function ShipModel({ version, speedRef }: ShipProps) {
  const bobRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!bobRef.current) return;
    const t = clock.getElapsedTime();
    bobRef.current.position.y = Math.sin(t * 2.1) * 0.06;
    bobRef.current.rotation.z = Math.sin(t * 1.5) * 0.03;
    bobRef.current.rotation.x = Math.cos(t * 1.8) * 0.02;
  });

  return (
    <group ref={bobRef}>
      {version === '1' && <ArchipelagoShip speedRef={speedRef} />}
      {version === '2' && <PortyardFreighter speedRef={speedRef} />}
      {version === '3' && <DioramaTugboat speedRef={speedRef} />}
    </group>
  );
}
