import { VersionId } from '../types/portfolio';

export interface ThemeConfig {
  id: VersionId;
  shortLabel: string;
  name: string;
  tagline: string;
  shipLabel: string;
  skyColor: string;
  fogColor: string;
  fogNear: number;
  fogFar: number;
  waterBase: string;
  waterHighlight: string;
  ambientColor: string;
  ambientIntensity: number;
  sunColor: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  accentHex: string;
  isDark: boolean;
}

export const THEMES: Record<VersionId, ThemeConfig> = {
  '1': {
    id: '1',
    shortLabel: 'V1 · Archipelago',
    name: 'Sunlit Maritime Archipelago',
    tagline: 'Cozy coastal daylight, teal waves & warm glass cards',
    shipLabel: 'Sankalp Pandey · Portfolio Vessel',
    skyColor: '#d9eef7',
    fogColor: '#d9eef7',
    fogNear: 46,
    fogFar: 120,
    waterBase: '#0e7490',
    waterHighlight: '#38bdf8',
    ambientColor: '#fff7ed',
    ambientIntensity: 0.9,
    sunColor: '#fff1d6',
    sunIntensity: 1.9,
    sunPosition: [28, 36, 18],
    accentHex: '#0284c7',
    isDark: false,
  },
  '2': {
    id: '2',
    shortLabel: 'V2 · Portyard',
    name: 'Midnight Industrial Portyard',
    tagline: 'Night cargo terminal, gantry cranes & telemetry HUD',
    shipLabel: 'Sankalp Pandey · Portfolio Vessel',
    skyColor: '#070d19',
    fogColor: '#091223',
    fogNear: 34,
    fogFar: 98,
    waterBase: '#08182b',
    waterHighlight: '#06b6d4',
    ambientColor: '#38bdf8',
    ambientIntensity: 0.45,
    sunColor: '#93c5fd',
    sunIntensity: 1.15,
    sunPosition: [-22, 28, -16],
    accentHex: '#22d3ee',
    isDark: true,
  },
  '3': {
    id: '3',
    shortLabel: 'V3 · Diorama',
    name: 'Tactile Paper & Brass Diorama',
    tagline: 'Warm studio miniature, puffing tugboat & Swiss editorial',
    shipLabel: 'Sankalp Pandey · Portfolio Vessel',
    skyColor: '#f5efe6',
    fogColor: '#f5efe6',
    fogNear: 52,
    fogFar: 130,
    waterBase: '#3b82a6',
    waterHighlight: '#7dd3fc',
    ambientColor: '#fffbeb',
    ambientIntensity: 1.05,
    sunColor: '#ffffff',
    sunIntensity: 1.75,
    sunPosition: [24, 42, 26],
    accentHex: '#d95d39',
    isDark: false,
  },
};
