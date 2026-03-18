import type { BuildConfig, BottleneckIssue, BottleneckSeverity, UsageScenario } from '../types';

function getResolutionFromScenario(usage: UsageScenario): string {
  if (usage.includes('4k')) return '4K';
  if (usage.includes('1440p')) return '1440p';
  return '1080p';
}

function getTargetFps(usage: UsageScenario): number {
  if (usage.includes('60')) return 60;
  if (usage.includes('144')) return 144;
  if (usage.includes('4k')) return 60;
  return 60;
}

function getRequiredRam(usage: UsageScenario): number {
  if (usage === 'ai_ml') return 32;
  if (usage === 'content_creation') return 32;
  if (usage === 'gaming_4k' || usage === 'gaming_1440p_144') return 16;
  return 8;
}

function getRequiredVram(usage: UsageScenario): number {
  if (usage === 'gaming_4k') return 12;
  if (usage === 'gaming_1440p_144') return 10;
  if (usage === 'ai_ml') return 16;
  if (usage === 'content_creation') return 12;
  return 8;
}

function severityFromGap(gap: number): BottleneckSeverity {
  if (gap >= 2) return 'critical';
  if (gap >= 1) return 'warning';
  if (gap > 0) return 'info';
  return 'ok';
}

export function detectBottlenecks(build: BuildConfig): BottleneckIssue[] {
  const issues: BottleneckIssue[] = [];
  const { cpu, gpu, motherboard, ram, storage, psu, monitor, cooler, usage } = build;

  // --- CPU / GPU imbalance ---
  if (cpu && gpu) {
    const tierDiff = gpu.tier - cpu.tier;
    if (tierDiff >= 2) {
      const severity = severityFromGap(tierDiff - 1);
      issues.push({
        id: 'cpu_bottleneck',
        component: 'CPU',
        severity,
        title: 'CPU is bottlenecking your GPU',
        description: `Your ${cpu.brand} ${cpu.model} (tier ${cpu.tier}) is significantly weaker than your ${gpu.brand} ${gpu.model} (tier ${gpu.tier}). The CPU cannot keep your GPU fully fed with work, limiting your FPS.`,
        score: Math.min(100, tierDiff * 25),
      });
    } else if (cpu.tier - gpu.tier >= 2) {
      issues.push({
        id: 'gpu_bottleneck',
        component: 'GPU',
        severity: 'warning',
        title: 'GPU is limiting your CPU\'s potential',
        description: `Your ${gpu.brand} ${gpu.model} (tier ${gpu.tier}) is holding back your high-end ${cpu.brand} ${cpu.model}. A GPU upgrade would unlock significantly more performance.`,
        score: Math.min(100, (cpu.tier - gpu.tier) * 20),
      });
    }
  }

  // --- RAM capacity ---
  if (ram && usage) {
    const required = getRequiredRam(usage);
    if (ram.capacity < required) {
      issues.push({
        id: 'ram_capacity',
        component: 'RAM',
        severity: ram.capacity < required / 2 ? 'critical' : 'warning',
        title: 'Insufficient RAM for your workload',
        description: `Your ${ram.capacity}GB of RAM is below the recommended ${required}GB for ${usage.replace(/_/g, ' ')}. This may cause slowdowns, stuttering, and excessive disk paging.`,
        score: Math.min(100, ((required - ram.capacity) / required) * 100),
      });
    }
  }

  // --- RAM speed for AMD ---
  if (ram && cpu && cpu.brand === 'AMD' && ram.type === 'DDR4' && ram.speed < 3600) {
    issues.push({
      id: 'ram_speed',
      component: 'RAM',
      severity: 'info',
      title: 'RAM speed below AMD optimum',
      description: `AMD CPUs (especially Zen 3/4) perform significantly better with RAM at 3600MHz+. Your ${ram.speed}MHz RAM leaves performance on the table.`,
      score: 25,
    });
  }

  // --- Storage bottleneck ---
  if (storage) {
    if (storage.type === 'HDD') {
      issues.push({
        id: 'storage_hdd_boot',
        component: 'Storage',
        severity: 'critical',
        title: 'HDD as primary drive causes major slowdowns',
        description: `Using an HDD (${storage.brand} ${storage.model}) as your primary drive results in dramatically slow boot times, long game load times, and system sluggishness.`,
        score: 80,
      });
    } else if (storage.type === 'SATA SSD' && usage && (usage === 'ai_ml' || usage === 'content_creation')) {
      issues.push({
        id: 'storage_sata',
        component: 'Storage',
        severity: 'info',
        title: 'SATA SSD may limit workload performance',
        description: `For ${usage.replace(/_/g, ' ')}, an NVMe SSD provides significantly faster data throughput for large file operations and model loading.`,
        score: 30,
      });
    }
  }

  // --- PSU headroom ---
  if (psu && cpu && gpu) {
    const estimatedLoad = cpu.tdp + gpu.tdp + 100; // +100W for rest of system
    const headroom = psu.wattage - estimatedLoad;
    if (headroom < 0) {
      issues.push({
        id: 'psu_insufficient',
        component: 'PSU',
        severity: 'critical',
        title: 'PSU is undersized for your build',
        description: `Your ${psu.wattage}W PSU may be insufficient for your system (estimated ~${estimatedLoad}W under load). Running at or over capacity risks instability and potential hardware damage.`,
        score: 90,
      });
    } else if (headroom < 100) {
      issues.push({
        id: 'psu_headroom',
        component: 'PSU',
        severity: 'warning',
        title: 'PSU has minimal headroom',
        description: `Your ${psu.wattage}W PSU has only ~${headroom}W of headroom (estimated ~${estimatedLoad}W load). This leaves no room for power spikes or future upgrades.`,
        score: 50,
      });
    }
  }

  // --- Monitor mismatch ---
  if (monitor && gpu && usage) {
    const resolution = getResolutionFromScenario(usage as UsageScenario);
    const targetFps = getTargetFps(usage as UsageScenario);

    if (monitor.refreshRate <= 60 && gpu.tier >= 3 && targetFps > 60) {
      issues.push({
        id: 'monitor_low_hz',
        component: 'Monitor',
        severity: 'warning',
        title: 'Monitor refresh rate limits GPU potential',
        description: `Your ${monitor.brand} ${monitor.model} is limited to ${monitor.refreshRate}Hz, but your ${gpu.brand} ${gpu.model} can drive much higher frame rates. You're leaving performance on the table.`,
        score: 45,
      });
    }

    if (monitor.resolution === '4K' && gpu.tier < 4 && resolution !== '4K') {
      issues.push({
        id: 'monitor_4k_gpu_weak',
        component: 'Monitor',
        severity: 'info',
        title: 'GPU may struggle at your monitor\'s native resolution',
        description: `Your 4K monitor paired with a mid-range GPU (${gpu.brand} ${gpu.model}) may result in suboptimal performance at native resolution.`,
        score: 30,
      });
    }

    // Adaptive sync mismatch
    if (
      (monitor.adaptiveSync === 'FreeSync' || monitor.adaptiveSync === 'FreeSync Premium') &&
      gpu.brand === 'NVIDIA'
    ) {
      issues.push({
        id: 'adaptive_sync_suboptimal',
        component: 'Monitor',
        severity: 'info',
        title: 'FreeSync monitor with NVIDIA GPU — limited compatibility',
        description: `Your FreeSync monitor works best with AMD GPUs. While NVIDIA supports G-Sync Compatible on many FreeSync monitors, you may get better results with an AMD GPU or a G-Sync monitor.`,
        score: 15,
      });
    }
  }

  // --- Cooling ---
  if (cooler && cpu) {
    if (cooler.tdpCapacity < cpu.tdp) {
      issues.push({
        id: 'cooling_insufficient',
        component: 'Cooler',
        severity: cooler.tdpCapacity < cpu.tdp * 0.7 ? 'critical' : 'warning',
        title: 'Cooler TDP capacity insufficient for CPU',
        description: `Your ${cooler.brand} ${cooler.model} (${cooler.tdpCapacity}W TDP capacity) cannot adequately cool your ${cpu.brand} ${cpu.model} (${cpu.tdp}W TDP), leading to thermal throttling.`,
        score: Math.min(100, ((cpu.tdp - cooler.tdpCapacity) / cpu.tdp) * 100),
      });
    } else if (cooler.model === 'Stock Cooler' && cpu.tdp > 65) {
      issues.push({
        id: 'cooling_stock_high_tdp',
        component: 'Cooler',
        severity: 'warning',
        title: 'Stock cooler on high-TDP CPU is not recommended',
        description: `Running a stock cooler on your ${cpu.brand} ${cpu.model} (${cpu.tdp}W TDP) will result in high temperatures and reduced performance. An aftermarket cooler is strongly recommended.`,
        score: 40,
      });
    }
  }

  // --- Motherboard limitations ---
  if (motherboard && storage) {
    if (motherboard.pcieVersion < 4 && storage.interface === 'PCIe 4.0 x4') {
      issues.push({
        id: 'mobo_pcie_bottleneck',
        component: 'Motherboard',
        severity: 'info',
        title: 'PCIe 3.0 motherboard bottlenecks Gen4 SSD',
        description: `Your ${motherboard.brand} ${motherboard.model} (PCIe ${motherboard.pcieVersion}) cannot take full advantage of your PCIe 4.0 NVMe SSD. The SSD will operate at roughly half its rated speed.`,
        score: 20,
      });
    }
  }

  // --- VRAM check ---
  if (gpu && usage) {
    const requiredVram = getRequiredVram(usage);
    if (gpu.vram < requiredVram) {
      issues.push({
        id: 'vram_insufficient',
        component: 'GPU',
        severity: gpu.vram < requiredVram / 2 ? 'critical' : 'warning',
        title: 'Insufficient VRAM for your workload',
        description: `Your ${gpu.brand} ${gpu.model} has ${gpu.vram}GB VRAM, but ${usage.replace(/_/g, ' ')} is recommended to have at least ${requiredVram}GB. This will cause stuttering and dropped frames.`,
        score: Math.min(100, ((requiredVram - gpu.vram) / requiredVram) * 100),
      });
    }
  }

  return issues.sort((a, b) => b.score - a.score);
}

export function calculateOverallScore(issues: BottleneckIssue[]): number {
  if (issues.length === 0) return 100;
  const maxDeduction = issues.reduce((sum, i) => {
    const weight = i.severity === 'critical' ? 1.0 : i.severity === 'warning' ? 0.6 : 0.3;
    return sum + i.score * weight;
  }, 0);
  return Math.max(0, Math.round(100 - maxDeduction / Math.max(1, issues.length)));
}
