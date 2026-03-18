import type { BuildConfig, UpgradeRecommendation, BottleneckIssue } from '../types';
import componentsData from '../data/components.json';

type ComponentsData = typeof componentsData;

export function generateUpgradeRecommendations(
  build: BuildConfig,
  bottlenecks: BottleneckIssue[]
): UpgradeRecommendation[] {
  const recommendations: UpgradeRecommendation[] = [];
  const bottleneckIds = new Set(bottlenecks.map((b) => b.id));
  const data: ComponentsData = componentsData;

  // CPU upgrade recommendation
  if (bottleneckIds.has('cpu_bottleneck') && build.cpu) {
    const betterCpus = data.cpus
      .filter(
        (c) =>
          c.socket === build.cpu!.socket &&
          c.tier > build.cpu!.tier
      )
      .sort((a, b) => a.tier - b.tier)
      .slice(0, 3);

    if (betterCpus.length > 0) {
      recommendations.push({
        id: 'upgrade_cpu',
        component: 'CPU',
        priority: 'high',
        title: 'Upgrade CPU to eliminate bottleneck',
        reason: `Your current CPU is limiting your GPU performance. Upgrading to a faster processor on the same socket will significantly increase FPS.`,
        suggestions: betterCpus.map((c) => `${c.brand} ${c.model} (${c.cores} cores, ${c.tdp}W TDP)`),
        estimatedGain: '15–35% FPS improvement in CPU-bound scenarios',
      });
    } else {
      // Platform upgrade needed
      recommendations.push({
        id: 'upgrade_cpu_platform',
        component: 'CPU + Motherboard',
        priority: 'high',
        title: 'Platform upgrade needed for best performance',
        reason: `No compatible higher-tier CPUs are available on your current socket. A platform upgrade (CPU + motherboard) would unlock top-tier performance.`,
        suggestions: [
          'AMD Ryzen 7 7700X + B650 motherboard (AM5)',
          'Intel Core i5-14600K + B760 motherboard (LGA1700)',
          'AMD Ryzen 9 7900X + X670E motherboard (AM5)',
        ],
        estimatedGain: '20–50% improvement in CPU-limited scenarios',
      });
    }
  }

  // GPU upgrade recommendation
  if (bottleneckIds.has('gpu_bottleneck') || bottleneckIds.has('vram_insufficient')) {
    const currentGpuTier = build.gpu?.tier ?? 1;
    const betterGpus = data.gpus
      .filter((g) => g.tier > currentGpuTier)
      .sort((a, b) => a.tier - b.tier)
      .slice(0, 3);

    recommendations.push({
      id: 'upgrade_gpu',
      component: 'GPU',
      priority: 'high',
      title: 'Upgrade GPU for better visual performance',
      reason: `Your GPU is the primary performance limiter. Upgrading will dramatically improve frame rates and enable higher quality settings.`,
      suggestions:
        betterGpus.length > 0
          ? betterGpus.map((g) => `${g.brand} ${g.model} (${g.vram}GB VRAM, ${g.tdp}W)`)
          : ['NVIDIA RTX 4070 Super', 'AMD RX 7800 XT', 'NVIDIA RTX 4080 Super'],
      estimatedGain: '30–80% performance improvement depending on resolution',
    });
  }

  // RAM upgrade recommendation
  if (bottleneckIds.has('ram_capacity')) {
    const currentRam = build.ram;
    const higherRams = data.rams
      .filter(
        (r) =>
          r.capacity > (currentRam?.capacity ?? 8) &&
          (!currentRam || r.type === currentRam.type)
      )
      .sort((a, b) => a.capacity - b.capacity)
      .slice(0, 3);

    recommendations.push({
      id: 'upgrade_ram_capacity',
      component: 'RAM',
      priority: 'medium',
      title: 'Add more RAM for smoother multitasking',
      reason: `More RAM will eliminate memory pressure, reduce stuttering, and allow larger workloads without paging to disk.`,
      suggestions:
        higherRams.length > 0
          ? higherRams.map((r) => `${r.brand} ${r.model} (${r.capacity}GB ${r.type} @ ${r.speed}MHz)`)
          : ['32GB DDR4-3600', '32GB DDR5-5600', '64GB DDR4-3600'],
      estimatedGain: 'Eliminates stuttering in RAM-limited scenarios',
    });
  }

  // RAM speed upgrade for AMD
  if (bottleneckIds.has('ram_speed') && build.cpu?.brand === 'AMD') {
    recommendations.push({
      id: 'upgrade_ram_speed',
      component: 'RAM',
      priority: 'low',
      title: 'Upgrade to faster RAM for AMD performance',
      reason: `AMD processors have tightly coupled memory controllers that benefit significantly from faster RAM, especially for gaming.`,
      suggestions: [
        'G.Skill Trident Z Neo 32GB DDR4-3600',
        'Corsair Vengeance DDR4-3600',
        'Teamgroup T-Force Vulcan 32GB DDR4-3600',
      ],
      estimatedGain: '5–15% gaming performance improvement on AMD',
    });
  }

  // Storage upgrade
  if (bottleneckIds.has('storage_hdd_boot')) {
    const nvmeSsds = data.storages
      .filter((s) => s.type === 'NVMe SSD')
      .slice(0, 3);

    recommendations.push({
      id: 'upgrade_storage_ssd',
      component: 'Storage',
      priority: 'high',
      title: 'Replace HDD with NVMe SSD for OS/games',
      reason: `An NVMe SSD will dramatically reduce boot times (from ~60s to ~10s), game load times, and system responsiveness.`,
      suggestions: nvmeSsds.map(
        (s) => `${s.brand} ${s.model} ${s.capacity >= 1000 ? `${s.capacity / 1000}TB` : `${s.capacity}GB`} (${s.interface})`
      ),
      estimatedGain: '5–10× faster boot and load times',
    });
  } else if (bottleneckIds.has('storage_sata')) {
    recommendations.push({
      id: 'upgrade_storage_nvme',
      component: 'Storage',
      priority: 'medium',
      title: 'Upgrade to NVMe SSD for workload performance',
      reason: `NVMe SSDs offer 3–7× higher sequential speeds than SATA SSDs, beneficial for large file I/O in creative/AI workloads.`,
      suggestions: [
        'Samsung 990 Pro 2TB (PCIe 4.0)',
        'WD Black SN850X 2TB (PCIe 4.0)',
        'Seagate FireCuda 530 2TB (PCIe 4.0)',
      ],
      estimatedGain: '3–7× faster sequential file transfers',
    });
  }

  // PSU upgrade
  if (bottleneckIds.has('psu_insufficient') || bottleneckIds.has('psu_headroom')) {
    const currentWatts = build.psu?.wattage ?? 0;
    const betterPsus = data.psus
      .filter((p) => p.wattage > currentWatts)
      .sort((a, b) => a.wattage - b.wattage)
      .slice(0, 3);

    recommendations.push({
      id: 'upgrade_psu',
      component: 'PSU',
      priority: 'high',
      title: 'Upgrade PSU for system stability',
      reason: `Your current PSU lacks headroom for your system's power draw. Upgrading ensures stable power delivery and supports future upgrades.`,
      suggestions:
        betterPsus.length > 0
          ? betterPsus.map((p) => `${p.brand} ${p.model} (${p.wattage}W, ${p.efficiency})`)
          : ['Corsair RM850x (850W, 80+ Gold)', 'Seasonic Focus GX-850 (850W, 80+ Gold)', 'be quiet! Dark Power 13 1000W'],
      estimatedGain: 'System stability and support for future upgrades',
    });
  }

  // Monitor upgrade
  if (bottleneckIds.has('monitor_low_hz')) {
    recommendations.push({
      id: 'upgrade_monitor',
      component: 'Monitor',
      priority: 'medium',
      title: 'Upgrade to high refresh rate monitor',
      reason: `Your GPU can deliver far more frames than your monitor can display. A high refresh rate monitor will unlock smoother gameplay.`,
      suggestions: [
        'LG 27GP850-B 1440p 165Hz (FreeSync/G-Sync Compatible)',
        'Samsung Odyssey G7 1440p 240Hz (G-Sync Compatible)',
        'ASUS ROG Swift PG279QM 1440p 240Hz (G-Sync)',
      ],
      estimatedGain: 'Significantly smoother gameplay and reduced motion blur',
    });
  }

  // Cooling upgrade
  if (bottleneckIds.has('cooling_insufficient') || bottleneckIds.has('cooling_stock_high_tdp')) {
    recommendations.push({
      id: 'upgrade_cooler',
      component: 'Cooler',
      priority: 'high',
      title: 'Upgrade CPU cooler to prevent thermal throttling',
      reason: `Your current cooler cannot adequately cool your CPU, causing thermal throttling that reduces performance and may shorten component lifespan.`,
      suggestions: [
        'Noctua NH-D15 (Air, 250W TDP)',
        'be quiet! Dark Rock Pro 4 (Air, 250W TDP)',
        'Corsair H150i Elite Capellix (360mm AIO, 300W TDP)',
        'Arctic Liquid Freezer II 360 (360mm AIO, 300W TDP)',
      ],
      estimatedGain: '5–20% performance uplift by eliminating thermal throttling',
    });
  }

  // Sort by priority
  const priorityOrder = { high: 0, medium: 1, low: 2 };
  return recommendations.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
}
