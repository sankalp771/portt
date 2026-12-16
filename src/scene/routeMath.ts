import * as THREE from 'three';
import { PORTS } from '../data/portfolio';

// Berth points just offshore of each dock so the ship pulls alongside cleanly
const BERTH_POINTS: THREE.Vector3[] = [
  new THREE.Vector3(-10.0, 0, 16.4), // Port 0: Origin
  new THREE.Vector3(-8.8, 0, 6.5),   // Mid curve 0->1
  new THREE.Vector3(-2.4, 0, -1.6),  // Port 1: Skills
  new THREE.Vector3(2.8, 0, -7.2),   // Mid curve 1->2
  new THREE.Vector3(9.2, 0, -5.4),   // Port 2: Projects
  new THREE.Vector3(14.5, 0, -1.4),  // Mid curve 2->3
  new THREE.Vector3(13.6, 0, 6.2),   // Port 3: Experience
  new THREE.Vector3(12.0, 0, 14.2),  // Mid curve 3->4
  new THREE.Vector3(6.2, 0, 18.0),   // Port 4: Contact
];

export const SHIP_ROUTE = new THREE.CatmullRomCurve3(BERTH_POINTS, false, 'catmullrom', 0.45);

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

export function getPortIndexForProgress(t: number): number {
  let closestIdx = 0;
  let minDiff = Infinity;
  for (let i = 0; i < PORT_ROUTE_TS.length; i++) {
    const diff = Math.abs(t - PORT_ROUTE_TS[i]);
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
