import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { VersionId } from '../types/portfolio';
import { THEMES } from '../data/themes';
import { SHIP_ROUTE } from './routeMath';

function AnimatedWater({ version }: { version: VersionId }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const theme = THEMES[version];

  const basePositions = useMemo(() => {
    const geo = new THREE.PlaneGeometry(210, 210, 52, 52);
    geo.rotateX(-Math.PI / 2);
    return { geo, original: Float32Array.from(geo.attributes.position.array) };
  }, []);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    const pos = meshRef.current.geometry.attributes.position;
    const orig = basePositions.original;
    const amp = version === '3' ? 0.14 : version === '1' ? 0.25 : 0.17;
    const speed = version === '2' ? 0.85 : 1.15;

    for (let i = 0; i < pos.count; i++) {
      const x = orig[i * 3];
      const z = orig[i * 3 + 2];
      const wave =
        Math.sin(x * 0.18 + t * speed) * amp +
        Math.cos(z * 0.22 + t * speed * 0.9) * amp * 0.85;
      pos.setY(i, wave - 0.15);
    }
    pos.needsUpdate = true;
    meshRef.current.geometry.computeVertexNormals();
  });

  return (
    <mesh ref={meshRef} geometry={basePositions.geo} receiveShadow>
      <meshStandardMaterial
        color={theme.waterBase}
        roughness={version === '2' ? 0.24 : version === '3' ? 0.72 : 0.38}
        metalness={version === '2' ? 0.58 : 0.12}
        flatShading={version !== '2'}
      />
    </mesh>
  );
}

function HorizonSkyline({ version }: { version: VersionId }) {
  const isV2 = version === '2';
  const isV3 = version === '3';

  const peaks = useMemo(
    () => [
      { pos: [-46, 2.2, -38] as [number, number, number], r: 10, h: 7.5 },
      { pos: [-26, 2.6, -48] as [number, number, number], r: 13, h: 9.5 },
      { pos: [6, 2.0, -52] as [number, number, number], r: 11, h: 7.0 },
      { pos: [38, 2.8, -42] as [number, number, number], r: 12, h: 9.0 },
      { pos: [54, 2.2, -8] as [number, number, number], r: 11, h: 7.5 },
      { pos: [52, 2.5, 28] as [number, number, number], r: 12, h: 8.5 },
      { pos: [-48, 2.3, 30] as [number, number, number], r: 12, h: 8.0 },
    ],
    [],
  );

  const cityTowers = useMemo(
    () => [
      { pos: [-16, 3.4, -46] as [number, number, number], w: 2.8, h: 7.5 },
      { pos: [-11, 4.5, -47] as [number, number, number], w: 2.4, h: 9.8 },
      { pos: [-6, 2.8, -46] as [number, number, number], w: 3.1, h: 6.2 },
      { pos: [22, 4.0, -45] as [number, number, number], w: 2.6, h: 8.6 },
      { pos: [27, 3.1, -46] as [number, number, number], w: 2.9, h: 6.8 },
    ],
    [],
  );

  return (
    <group>
      {/* Distant Coastal Mountain Ridges */}
      {peaks.map((p, i) => (
        <mesh key={i} position={p.pos}>
          <coneGeometry args={[p.r, p.h, 6]} />
          <meshStandardMaterial
            color={isV2 ? '#0f2038' : isV3 ? '#d6cbb8' : '#7ea89a'}
            roughness={0.9}
            flatShading
          />
        </mesh>
      ))}

      {/* Distant Harbor Skyline Silhouettes (especially dramatic in V2) */}
      {cityTowers.map((t, i) => (
        <group key={i} position={t.pos}>
          <mesh>
            <boxGeometry args={[t.w, t.h, t.w]} />
            <meshStandardMaterial
              color={isV2 ? '#0c1a30' : isV3 ? '#e6decb' : '#cbd5e1'}
              roughness={0.7}
            />
          </mesh>
          {isV2 && (
            <mesh position={[0, t.h * 0.25, t.w * 0.51]}>
              <planeGeometry args={[t.w * 0.65, t.h * 0.35]} />
              <meshBasicMaterial color={i % 2 === 0 ? '#22d3ee' : '#f59e0b'} transparent opacity={0.45} />
            </mesh>
          )}
        </group>
      ))}
    </group>
  );
}

function SoaringBirdsOrDrones({ version }: { version: VersionId }) {
  const groupRef = useRef<THREE.Group>(null);
  const isV2 = version === '2';

  const flyers = useMemo(
    () => [
      { cx: -6, cz: 8, radius: 7.5, speed: 0.45, y: 7.2, phase: 0 },
      { cx: -6, cz: 8, radius: 8.8, speed: 0.42, y: 8.1, phase: 2.1 },
      { cx: 8, cz: -4, radius: 8.2, speed: 0.38, y: 7.8, phase: 1.1 },
      { cx: 12, cz: 10, radius: 9.0, speed: 0.4, y: 8.5, phase: 3.4 },
      { cx: 2, cz: 16, radius: 6.5, speed: 0.5, y: 6.9, phase: 4.5 },
    ],
    [],
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, i) => {
      const f = flyers[i];
      if (!f) return;
      const angle = t * f.speed + f.phase;
      child.position.set(
        f.cx + Math.cos(angle) * f.radius,
        f.y + Math.sin(t * 2 + i) * 0.35,
        f.cz + Math.sin(angle) * f.radius,
      );
      child.rotation.y = -angle;
    });
  });

  return (
    <group ref={groupRef}>
      {flyers.map((_, i) => (
        <group key={i}>
          {isV2 ? (
            <mesh>
              <octahedronGeometry args={[0.16, 0]} />
              <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={1.6} />
            </mesh>
          ) : (
            <group>
              <mesh rotation={[0, 0, 0.25]} position={[-0.18, 0, 0]}>
                <boxGeometry args={[0.38, 0.04, 0.14]} />
                <meshStandardMaterial color="#ffffff" />
              </mesh>
              <mesh rotation={[0, 0, -0.25]} position={[0.18, 0, 0]}>
                <boxGeometry args={[0.38, 0.04, 0.14]} />
                <meshStandardMaterial color="#ffffff" />
              </mesh>
            </group>
          )}
        </group>
      ))}
    </group>
  );
}

function DriftingClouds() {
  const groupRef = useRef<THREE.Group>(null);
  const cloudSeeds = useMemo(
    () => [
      { pos: [-18, 17, -14] as [number, number, number], scale: 1.4 },
      { pos: [14, 19, -20] as [number, number, number], scale: 1.8 },
      { pos: [28, 16, 10] as [number, number, number], scale: 1.3 },
      { pos: [-24, 18, 22] as [number, number, number], scale: 1.5 },
      { pos: [2, 20, 28] as [number, number, number], scale: 1.2 },
    ],
    [],
  );

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.position.x = Math.sin(clock.getElapsedTime() * 0.08) * 4;
  });

  return (
    <group ref={groupRef}>
      {cloudSeeds.map((c, idx) => (
        <group key={idx} position={c.pos} scale={c.scale}>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[3.4, 0.9, 1.6]} />
            <meshStandardMaterial color="#ffffff" roughness={0.9} />
          </mesh>
          <mesh position={[0.6, 0.55, 0.1]}>
            <boxGeometry args={[1.8, 0.75, 1.2]} />
            <meshStandardMaterial color="#ffffff" roughness={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function PortyardGridAndStars() {
  const stars = useMemo(() => {
    const arr: [number, number, number][] = [];
    for (let i = 0; i < 70; i++) {
      const angle = (i / 70) * Math.PI * 2;
      const r = 45 + (i % 6) * 8;
      arr.push([Math.cos(angle) * r, 15 + (i % 7) * 3, Math.sin(angle) * r]);
    }
    return arr;
  }, []);

  return (
    <group>
      <gridHelper args={[140, 56, '#0ea5e9', '#0f2942']} position={[0, 0.03, 4]} />
      {stars.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[0.12, 6, 6]} />
          <meshBasicMaterial color={i % 3 === 0 ? '#38bdf8' : '#e2e8f0'} />
        </mesh>
      ))}
    </group>
  );
}

function DioramaRouteSpline() {
  const points = useMemo(() => {
    return SHIP_ROUTE.getPoints(90).map((p) => new THREE.Vector3(p.x, 0.18, p.z));
  }, []);

  return (
    <group>
      <Line points={points} color="#d95d39" lineWidth={2.5} dashed dashSize={0.75} gapSize={0.55} />
      {/* Brass compass ring in harbor center */}
      <group position={[3.5, 0.06, 6.5]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.2, 2.5, 32]} />
          <meshStandardMaterial color="#b45309" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <ringGeometry args={[0.35, 0.5, 16]} />
          <meshStandardMaterial color="#b45309" metalness={0.6} roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
}

function ChannelBuoys({ version }: { version: VersionId }) {
  const buoyCoords: [number, number, number][] = useMemo(
    () => [
      [-10.2, 0, 12.2],
      [-4.2, 0, 3.2],
      [4.5, 0, -7.8],
      [14.8, 0, 1.8],
      [9.4, 0, 16.5],
      [1.2, 0, 11.2],
    ],
    [],
  );

  const groupRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.children.forEach((child, i) => {
      child.position.y = Math.sin(t * 2 + i * 1.1) * 0.08;
      child.rotation.z = Math.sin(t * 1.4 + i) * 0.08;
    });
  });

  const baseColor = version === '2' ? '#1e293b' : version === '3' ? '#fef3c7' : '#ef4444';
  const topColor = version === '2' ? '#22d3ee' : version === '3' ? '#d95d39' : '#f8fafc';

  return (
    <group ref={groupRef}>
      {buoyCoords.map((pos, i) => (
        <group key={i} position={pos}>
          <mesh position={[0, 0.25, 0]} castShadow>
            <cylinderGeometry args={[0.28, 0.36, 0.5, 10]} />
            <meshStandardMaterial color={baseColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.72, 0]} castShadow>
            <coneGeometry args={[0.2, 0.48, 8]} />
            <meshStandardMaterial
              color={topColor}
              emissive={version === '2' ? '#06b6d4' : '#fde047'}
              emissiveIntensity={version === '2' ? 1.5 : 0.4}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function OceanAndSky({ version }: { version: VersionId }) {
  const routePoints = useMemo(
    () => SHIP_ROUTE.getPoints(90).map((p) => new THREE.Vector3(p.x, 0.14, p.z)),
    [],
  );

  return (
    <group>
      <AnimatedWater version={version} />
      <HorizonSkyline version={version} />
      <SoaringBirdsOrDrones version={version} />
      <ChannelBuoys version={version} />
      {version === '1' && (
        <>
          <DriftingClouds />
          <Line points={routePoints} color="#e0f2fe" lineWidth={1.6} dashed dashSize={0.9} gapSize={0.8} />
        </>
      )}
      {version === '2' && (
        <>
          <PortyardGridAndStars />
          <Line points={routePoints} color="#22d3ee" lineWidth={1.8} dashed dashSize={0.6} gapSize={0.6} />
        </>
      )}
      {version === '3' && <DioramaRouteSpline />}
    </group>
  );
}
