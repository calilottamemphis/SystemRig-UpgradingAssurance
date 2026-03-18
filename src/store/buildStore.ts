import { create } from 'zustand';
import type { BuildConfig, AnalysisResult, UsageScenario, CPU, GPU, Motherboard, RAM, Storage, PSU, Monitor, Cooler } from '../types';

interface BuildStore {
  build: BuildConfig;
  analysisResult: AnalysisResult | null;
  hasAnalyzed: boolean;
  setCpu: (cpu: CPU | null) => void;
  setGpu: (gpu: GPU | null) => void;
  setMotherboard: (motherboard: Motherboard | null) => void;
  setRam: (ram: RAM | null) => void;
  setStorage: (storage: Storage | null) => void;
  setPsu: (psu: PSU | null) => void;
  setMonitor: (monitor: Monitor | null) => void;
  setCooler: (cooler: Cooler | null) => void;
  setUsage: (usage: UsageScenario | null) => void;
  setAnalysisResult: (result: AnalysisResult | null) => void;
  setHasAnalyzed: (value: boolean) => void;
  resetBuild: () => void;
}

const initialBuild: BuildConfig = {
  cpu: null,
  gpu: null,
  motherboard: null,
  ram: null,
  storage: null,
  psu: null,
  monitor: null,
  cooler: null,
  usage: null,
};

export const useBuildStore = create<BuildStore>((set) => ({
  build: initialBuild,
  analysisResult: null,
  hasAnalyzed: false,
  setCpu: (cpu) => set((s) => ({ build: { ...s.build, cpu }, hasAnalyzed: false })),
  setGpu: (gpu) => set((s) => ({ build: { ...s.build, gpu }, hasAnalyzed: false })),
  setMotherboard: (motherboard) => set((s) => ({ build: { ...s.build, motherboard }, hasAnalyzed: false })),
  setRam: (ram) => set((s) => ({ build: { ...s.build, ram }, hasAnalyzed: false })),
  setStorage: (storage) => set((s) => ({ build: { ...s.build, storage }, hasAnalyzed: false })),
  setPsu: (psu) => set((s) => ({ build: { ...s.build, psu }, hasAnalyzed: false })),
  setMonitor: (monitor) => set((s) => ({ build: { ...s.build, monitor }, hasAnalyzed: false })),
  setCooler: (cooler) => set((s) => ({ build: { ...s.build, cooler }, hasAnalyzed: false })),
  setUsage: (usage) => set((s) => ({ build: { ...s.build, usage }, hasAnalyzed: false })),
  setAnalysisResult: (result) => set({ analysisResult: result }),
  setHasAnalyzed: (value) => set({ hasAnalyzed: value }),
  resetBuild: () => set({ build: initialBuild, analysisResult: null, hasAnalyzed: false }),
}));
