import { PortDefinition, PortfolioData } from '../types/portfolio';

export const PORTS: PortDefinition[] = [
  {
    id: 'origin',
    index: 0,
    code: 'PT-01',
    coordinates: '37.8044° N, 122.4194° W',
    routeT: 0.03,
    dockPosition: [-14, 0, 14],
    dockRotationY: 0.85,
    titles: {
      '1': { name: 'Port Origin', subtitle: 'Departure Pier & Intro' },
      '2': { name: 'Berth Alpha-01', subtitle: 'Command Manifest' },
      '3': { name: 'Harbor Zero', subtitle: 'Home Slip & Overview' },
    },
  },
  {
    id: 'skills',
    index: 1,
    code: 'PT-02',
    coordinates: '37.8199° N, 122.3910° W',
    routeT: 0.27,
    dockPosition: [-6, 0, -4],
    dockRotationY: 0.98,
    titles: {
      '1': { name: 'Craft & Drydock', subtitle: 'Stack, Tools & Capabilities' },
      '2': { name: 'Container Yard', subtitle: 'Loaded Modules & Stack' },
      '3': { name: 'Timber & Brass Yard', subtitle: 'Toolkit & Craft' },
    },
  },
  {
    id: 'projects',
    index: 2,
    code: 'PT-03',
    coordinates: '37.8350° N, 122.3620° W',
    routeT: 0.52,
    dockPosition: [9, 0, -10],
    dockRotationY: 0.06,
    titles: {
      '1': { name: 'Work Archipelago', subtitle: 'Featured Launches & Case Studies' },
      '2': { name: 'Deepwater Terminal', subtitle: 'Production Cargo & Systems' },
      '3': { name: 'Model Slipways', subtitle: 'Selected Builds' },
    },
  },
  {
    id: 'experience',
    index: 3,
    code: 'PT-04',
    coordinates: '37.8520° N, 122.3380° W',
    routeT: 0.76,
    dockPosition: [18, 0, 5],
    dockRotationY: -1.18,
    titles: {
      '1': { name: "Captain's Log", subtitle: 'Voyages & Career Milestones' },
      '2': { name: 'Channel Telemetry', subtitle: 'Service Record & Timeline' },
      '3': { name: 'Buoy Ledger', subtitle: 'Expeditions & Roles' },
    },
  },
  {
    id: 'contact',
    index: 4,
    code: 'PT-05',
    coordinates: '37.8705° N, 122.3120° W',
    routeT: 0.97,
    dockPosition: [8, 0, 22],
    dockRotationY: -2.53,
    titles: {
      '1': { name: 'Signal Lighthouse', subtitle: 'Hail the Ship & Connect' },
      '2': { name: 'Radio Beacon 05', subtitle: 'Open Comms Channel' },
      '3': { name: 'Post & Brass Tower', subtitle: 'Send a Dispatch' },
    },
  },
];

export const PORTFOLIO_DATA: PortfolioData = {
  captainName: 'Alex Mercer',
  shipName: 'MV Horizon',
  role: 'Creative Full-Stack Engineer',
  tagline: 'Crafting resilient web systems, interactive 3D worlds, and sharp product interfaces.',
  bio: 'I design and engineer products that feel alive — blending clean distributed backends with playful WebGL and high-craft UI. Currently sailing toward ambitious frontend architecture and creative engineering roles.',
  location: 'San Francisco / Remote',
  availability: 'Open for select projects & full-time roles',
  email: 'hello@alexmercer.dev',
  github: 'https://github.com',
  linkedin: 'https://linkedin.com',
  resumeUrl: '#resume',
  skills: [
    {
      label: 'Frontend & 3D',
      cargoCode: 'CRATE-FE',
      items: ['React / Next.js', 'TypeScript', 'Three.js / R3F', 'Tailwind CSS', 'WebGL Shaders', 'Framer Motion'],
    },
    {
      label: 'Backend & Cloud',
      cargoCode: 'CRATE-BE',
      items: ['Node.js', 'Python / FastAPI', 'PostgreSQL', 'Redis', 'Docker', 'Edge Workers'],
    },
    {
      label: 'Product & Craft',
      cargoCode: 'CRATE-UX',
      items: ['Design Systems', 'Figma Prototyping', 'Performance Tuning', 'Accessibility', 'CI/CD Pipelines'],
    },
  ],
  projects: [
    {
      id: 'meridian-os',
      title: 'Meridian Spatial Canvas',
      category: 'WebGL / Product',
      year: '2026',
      summary:
        'A collaborative infinite-canvas workspace running at 60fps with WebGL instanced rendering, live cursors, and CRDT state sync.',
      stack: ['TypeScript', 'Three.js', 'Yjs', 'WebSockets'],
      metrics: '60fps @ 10k nodes',
      liveUrl: 'https://example.com',
      repoUrl: 'https://github.com',
      accent: '#0ea5e9',
    },
    {
      id: 'harbor-flow',
      title: 'HarborFlow Logistics AI',
      category: 'Full-Stack SaaS',
      year: '2025',
      summary:
        'Real-time vessel routing & berth scheduling dashboard that predicts port congestion and cuts idle fuel burn across 14 terminals.',
      stack: ['Next.js', 'Python', 'PostgreSQL', 'Mapbox'],
      metrics: '-18% berth wait time',
      liveUrl: 'https://example.com',
      repoUrl: 'https://github.com',
      accent: '#f59e0b',
    },
    {
      id: 'synth-tide',
      title: 'TideSynth Audio Lab',
      category: 'Creative Coding',
      year: '2025',
      summary:
        'Browser-based polyphonic synthesizer pairing WebAudio DSP nodes with reactive ocean-wave shader visuals.',
      stack: ['WebAudio', 'GLSL', 'React', 'Vite'],
      metrics: '45k+ monthly jams',
      liveUrl: 'https://example.com',
      repoUrl: 'https://github.com',
      accent: '#10b981',
    },
  ],
  experience: [
    {
      period: '2024 — Present',
      role: 'Senior Frontend & Creative Engineer',
      company: 'Northstar Studio',
      location: 'Remote',
      highlights: [
        'Architected interactive 3D product configurators boosting conversion by 28%.',
        'Led design system unification across 4 React + TypeScript web apps.',
      ],
    },
    {
      period: '2022 — 2024',
      role: 'Full-Stack Software Engineer',
      company: 'Beacon Cloud Systems',
      location: 'San Francisco, CA',
      highlights: [
        'Built real-time telemetry pipelines handling 120k events/min with sub-second UI updates.',
        'Reduced bundle size by 42% and automated end-to-end visual regression checks.',
      ],
    },
    {
      period: '2020 — 2022',
      role: 'Product Engineer',
      company: 'Harborline Labs',
      location: 'Seattle, WA',
      highlights: [
        'Shipped responsive mobile-first web tools used daily by 30k+ field operators.',
      ],
    },
  ],
};
