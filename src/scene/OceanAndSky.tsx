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
    const geo = new THREE.PlaneGeometry(180, 180, 48, 48);
    geo.rotateX(-Math.PI / 2);
    return { geo, original: Float32Array.from(geo.attributes.position.array) };
  }, []);

  useFrame(({ clock }) => {
    if (!meshRef.current) return;
    const t = clock.getElapsedTime();
    const pos = meshRef.current.geometry.attributes.position;
    const orig = basePositions.original;
    const amp = version === '3' ? 0.14 : version === '1' ? 0.24 : 0.16;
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
        roughness={version === '2' ? 0.25 : version === '3' ? 0.72 : 0.4}
        metalness={version === '2' ? 0.55 : 0.1}
        flatShading={version !== '2'}
      />
    </mesh>
  );
}

function DriftingClouds() {
  const groupRef = useRef<THREE.Group>(null);
  const cloudSeeds = useMemo(
    () => [
      { pos: [-18, 16, -12] as [number, number, number], scale: 1.4 },
      { pos: [14, 18, -18] as [number, number, number], scale: 1.8 },
      { pos: [26, 15, 10] as [number, number, number], scale: 1.3 },
      { pos: [-24, 17, 20] as [number, number, number], scale: 1.5 },
      { pos: [2, 19, 26] as [number, number, number], scale: 1.2 },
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
    for (let i = 0; i < 65; i++) {
      const angle = (i / 65) * Math.PI * 2;
      const r = 42 + (i % 5) * 8;
      arr.push([Math.cos(angle) * r, 14 + (i % 7) * 3, Math.sin(angle) * r]);
    }
    return arr;
  }, []);

  return (
    <group>
      <gridHelper args={[120, 48, '#0ea5e9', '#0f2942']} position={[0, 0.03, 4]} />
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
      <Line
        points={points}
        color="#d95d39"
        lineWidth={2.5}
        dashed
        dashSize={0.75}
        gapSize={0.55}
      />
      {/* Brass compass ring in harbor center */}
      <group position={[2, 0.06, 6]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[2.1, 2.35, 32]} />
          <meshStandardMaterial color="#b45309" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <ringGeometry args={[0.3, 0.45, 16]} />
          <meshStandardMaterial color="#b45309" metalness={0.6} roughness={0.35} />
        </mesh>
      </group>
    </group>
  );
}

function ChannelBuoys({ version }: { version: VersionId }) {
  const buoyCoords: [number, number, number][] = useMemo(
    () => [
      [-11.5, 0, 11.2],
      [-5.6, 0, 2.5],
      [3.5, 0, -9.2],
      [15.6, 0, 0.4],
      [11.2, 0, 16.2],
      [-1.5, 0, 12.8],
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

  const baseColor = version === '2' ? '#0f172a' : version === '3' ? '#fef3c7' : '#ef4444';
  const topColor = version === '2' ? '#22d3ee' : version === '3' ? '#d95d39' : '#f8fafc';

  return (
    <group ref={groupRef}>
      {buoyCoords.map((pos, i) => (
        <group key={i} position={pos}>
          <mesh position={[0, 0.25, 0]} castShadow>
            <cylinderGeometry args={[0.26, 0.34, 0.5, 10]} />
            <meshStandardMaterial color={baseColor} roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.68, 0]} castShadow>
            <coneGeometry args={[0.18, 0.42, 8]} />
            <meshStandardMaterial
              color={topColor}
              emissive={version === '2' ? '#06b6d4' : '#000000'}
              emissiveIntensity={version === '2' ? 1.4 : 0}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function OceanAndSky({ version }: { version: VersionId }) {
  const routePoints = useMemo(
    () => SHIP_ROUTE.getPoints(80).map((p) => new THREE.Vector3(p.x, 0.14, p.z)),
    [],
  );

  return (
    <group>
      <AnimatedWater version={version} />
      <ChannelBuoys version={version} />
      {version === '1' && (
        <>
          <DriftingClouds />
          <Line points={routePoints} color="#e0f2fe" lineWidth={1.5} dashed dashSize={0.9} gapSize={0.8} />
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
