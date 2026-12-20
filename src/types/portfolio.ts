export type VersionId = '1' | '2' | '3';

export type PortKey = 'origin' | 'skills' | 'projects' | 'experience' | 'contact';

export interface ProjectItem {
  id: string;
  title: string;
  category: string;
  year: string;
  summary: string;
  stack: string[];
  metrics: string;
  liveUrl?: string;
  repoUrl: string;
  accent: string;
}

export interface SkillGroup {
  label: string;
  cargoCode: string;
  items: string[];
}

export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  location: string;
  highlights: string[];
}

export interface PortDefinition {
  id: PortKey;
  index: number;
  code: string;
  locationLabel: string;
  routeT: number;
  dockPosition: [number, number, number];
  dockRotationY: number;
  titles: Record<VersionId, { name: string; subtitle: string }>;
}

export interface PortfolioData {
  captainName: string;
  shipName: string;
  role: string;
  tagline: string;
  bio: string;
  location: string;
  availability: string;
  email: string;
  github: string;
  linkedin: string;
  resumeUrl?: string;
  skills: SkillGroup[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
}
