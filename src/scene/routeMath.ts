import * as THREE from 'three';
import { PORTS } from '../data/portfolio';

// Berth points ~6.3 units offshore of each dock so massive harbor piers sit cleanly alongside
const BERTH_POINTS: THREE.Vector3[] = [
  new THREE.Vector3(-9.2, 0, 18.2), // Port 0: Origin
  new THREE.Vector3(-7.4, 0, 7.2),  // Mid curve 0->1
  new THREE.Vector3(-0.8, 0, -0.5), // Port 1: Skills
  new THREE.Vector3(3.4, 0, -4.8),  // Mid curve 1->2
  new THREE.Vector3(9.4, 0, -3.6),  // Port 2: Projects
  new THREE.Vector3(13.8, 0, 0.2),  // Mid curve 2->3
  new THREE.Vector3(12.2, 0, 7.4),  // Port 3: Experience
  new THREE.Vector3(10.0, 0, 14.4), // Mid curve 3->4
  new THREE.Vector3(4.4, 0, 16.8),  // Port 4: Contact
];

export const SHIP_ROUTE = new THREE.CatmullRomCurve3(BERTH_POINTS, true, 'catmullrom', 0.45);

const PORT_BERTH_INDICES = [0, 2, 4, 6, 8];

// Compute exact t on the curve closest to each port's berth point
function computePortRouteTs(): number[] {
  const samples = 400;
  const sampledPoints: THREE.Vector3[] = [];
  for (let i = 0; i <= samples; i++) {
    sampledPoints.push(SHIP_ROUTE.getPointAt(i / samples));
  }

  return PORT_BERTH_INDICES.map((idx) => {
    const target = BERTH_POINTS[idx];
    let bestT = 0;
    let bestDist = Infinity;
    for (let i = 0; i <= samples; i++) {
      const d = sampledPoints[i].distanceToSquared(target);
      if (d < bestDist) {
        bestDist = d;
        bestT = i / samples;
      }
    }
    return bestT;
  });
}

export const PORT_ROUTE_TS = computePortRouteTs();

export function wrapRouteProgress(t: number): number {
  return THREE.MathUtils.euclideanModulo(t, 1);
}

export function getPortRouteProgressNear(currentProgress: number, portIndex: number): number {
  const portT = PORT_ROUTE_TS[portIndex] ?? PORT_ROUTE_TS[0] ?? 0;
  return portT + Math.round(currentProgress - portT);
}

export function getPortIndexForProgress(t: number): number {
  const wrappedT = wrapRouteProgress(t);
  let closestIdx = 0;
  let minDiff = Infinity;
  for (let i = 0; i < PORT_ROUTE_TS.length; i++) {
    const diff = Math.abs(wrappedT - PORT_ROUTE_TS[i]);
    if (diff < minDiff) {
      minDiff = diff;
      closestIdx = i;
    }
  }
  return closestIdx;
}

export function getNearestPortIndexByPosition(pos: THREE.Vector3): number {
  let closestIdx = 0;
  let minDist = Infinity;
  for (let i = 0; i < PORTS.length; i++) {
    const [dx, dy, dz] = PORTS[i].dockPosition;
    const d = pos.distanceToSquared(new THREE.Vector3(dx, dy, dz));
    if (d < minDist) {
      minDist = d;
      closestIdx = i;
    }
  }
  return closestIdx;
}

export function getHeadingDegrees(yawRadians: number): number {
  // Convert yaw in radians to 0..359 compass bearing
  const deg = (((-yawRadians * 180) / Math.PI) % 360 + 360) % 360;
  return Math.round(deg);
}
