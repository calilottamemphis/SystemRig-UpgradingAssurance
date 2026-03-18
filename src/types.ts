export interface CPU {
  id: string;
  brand: string;
  model: string;
  socket: string;
  cores: number;
  tdp: number;
  tier: number;
}

export interface GPU {
  id: string;
  brand: string;
  model: string;
  vram: number;
  tier: number;
  tdp: number;
  pcie: number;
}

export interface Motherboard {
  id: string;
  brand: string;
  model: string;
  chipset: string;
  socket: string;
  pcieVersion: number;
  memorySlots: number;
  maxMemory: number;
  ddr5Support: boolean;
}

export interface RAM {
  id: string;
  brand: string;
  model: string;
  capacity: number;
  speed: number;
  type: string;
}

export interface Storage {
  id: string;
  brand: string;
  model: string;
  capacity: number;
  type: string;
  interface: string;
  readSpeed: number;
  writeSpeed: number;
}

export interface PSU {
  id: string;
  brand: string;
  model: string;
  wattage: number;
  efficiency: string;
}

export interface Monitor {
  id: string;
  brand: string;
  model: string;
  resolution: string;
  refreshRate: number;
  adaptiveSync: string;
}

export interface Cooler {
  id: string;
  brand: string;
  model: string;
  type: string;
  tdpCapacity: number;
}

export type UsageScenario =
  | 'gaming_1080p_60'
  | 'gaming_1080p_144'
  | 'gaming_1440p_144'
  | 'gaming_4k'
  | 'content_creation'
  | 'ai_ml'
  | 'productivity'
  | 'mixed';

export interface BuildConfig {
  cpu: CPU | null;
  gpu: GPU | null;
  motherboard: Motherboard | null;
  ram: RAM | null;
  storage: Storage | null;
  psu: PSU | null;
  monitor: Monitor | null;
  cooler: Cooler | null;
  usage: UsageScenario | null;
}

export type BottleneckSeverity = 'critical' | 'warning' | 'info' | 'ok';

export interface BottleneckIssue {
  id: string;
  component: string;
  severity: BottleneckSeverity;
  title: string;
  description: string;
  score: number;
}

export interface UpgradeRecommendation {
  id: string;
  component: string;
  priority: 'high' | 'medium' | 'low';
  title: string;
  reason: string;
  suggestions: string[];
  estimatedGain: string;
}

export interface AnalysisResult {
  overallScore: number;
  bottlenecks: BottleneckIssue[];
  recommendations: UpgradeRecommendation[];
  summary: string;
}
