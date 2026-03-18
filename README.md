# ⚙️ SystemRig Upgrading Assurance

A PC bottleneck detection and upgrade advisor tool. Enter your current PC build components, select your usage scenario, and get a detailed analysis of performance bottlenecks with prioritized upgrade recommendations.

## Features

- **Component Selection** — Select your CPU, GPU, Motherboard, RAM, Storage, PSU, Monitor, and Cooler from a curated database of real components
- **Usage Scenario Selection** — Choose from gaming (1080p/1440p/4K), content creation, AI/ML workloads, productivity, or mixed use
- **Bottleneck Detection** — Analyzes CPU/GPU tier imbalance, RAM capacity and speed, storage type, PSU headroom, monitor refresh rate mismatch, cooling adequacy, VRAM requirements, and more
- **Upgrade Recommendations** — Prioritized (High/Medium/Low) upgrade suggestions with specific product recommendations and estimated performance gains
- **Visual Build Health Score** — Animated score ring showing overall build balance

## Tech Stack

- React + TypeScript
- Tailwind CSS (via `@tailwindcss/vite`)
- Zustand (state management)
- Vite

## Getting Started

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Project Structure

```
src/
  components/
    ComponentSelector.tsx   # Dropdown selectors for all PC parts
    UsageScenarioForm.tsx    # Usage scenario toggle buttons
    BottleneckVisualizer.tsx # Visual representation of bottlenecks
    UpgradeCard.tsx          # Individual upgrade recommendation card
    BuildSummary.tsx         # Current build overview sidebar
  data/
    components.json          # Database of CPUs, GPUs, motherboards, etc.
    compatibilityRules.json  # Socket, PSU, and compatibility rules
  logic/
    bottleneckDetection.ts   # Bottleneck scoring algorithm
    upgradeEngine.ts         # Upgrade recommendation engine
  store/
    buildStore.ts            # Zustand state management
  types.ts                   # TypeScript interfaces
```
