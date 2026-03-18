
import type { BuildConfig } from '../types';

interface Props {
  build: BuildConfig;
}

function Row({ label, value, icon }: { label: string; value: string | null; icon: string }) {
  return (
    <div className="flex items-start gap-3 py-2 border-b border-gray-100 dark:border-gray-800 last:border-0">
      <span className="text-base w-6 flex-shrink-0">{icon}</span>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">{label}</p>
        <p className="text-sm text-gray-800 dark:text-gray-100 mt-0.5 truncate">
          {value ?? <span className="text-gray-400 dark:text-gray-600 italic">Not selected</span>}
        </p>
      </div>
    </div>
  );
}

export default function BuildSummary({ build }: Props) {
  const rows = [
    {
      label: 'CPU',
      icon: '🔲',
      value: build.cpu ? `${build.cpu.brand} ${build.cpu.model} (${build.cpu.socket}, ${build.cpu.cores}c)` : null,
    },
    {
      label: 'GPU',
      icon: '🎮',
      value: build.gpu ? `${build.gpu.brand} ${build.gpu.model} (${build.gpu.vram}GB VRAM)` : null,
    },
    {
      label: 'Motherboard',
      icon: '🖥️',
      value: build.motherboard
        ? `${build.motherboard.brand} ${build.motherboard.model} (${build.motherboard.chipset})`
        : null,
    },
    {
      label: 'RAM',
      icon: '💾',
      value: build.ram
        ? `${build.ram.capacity}GB ${build.ram.type} @ ${build.ram.speed}MHz`
        : null,
    },
    {
      label: 'Storage',
      icon: '💽',
      value: build.storage
        ? `${build.storage.brand} ${build.storage.model} — ${build.storage.capacity >= 1000 ? `${build.storage.capacity / 1000}TB` : `${build.storage.capacity}GB`} ${build.storage.type}`
        : null,
    },
    {
      label: 'PSU',
      icon: '⚡',
      value: build.psu ? `${build.psu.brand} ${build.psu.model} (${build.psu.wattage}W, ${build.psu.efficiency})` : null,
    },
    {
      label: 'Monitor',
      icon: '🖱️',
      value: build.monitor
        ? `${build.monitor.brand} ${build.monitor.model} — ${build.monitor.resolution} ${build.monitor.refreshRate}Hz`
        : null,
    },
    {
      label: 'Cooler',
      icon: '❄️',
      value: build.cooler ? `${build.cooler.brand} ${build.cooler.model} (${build.cooler.type})` : null,
    },
  ];

  const selectedCount = rows.filter((r) => r.value !== null).length;

  return (
    <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 overflow-hidden">
      <div className="px-4 py-3 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
        <p className="font-semibold text-gray-700 dark:text-gray-200 text-sm">Current Build</p>
        <span className="text-xs text-gray-500 dark:text-gray-400">{selectedCount}/{rows.length} components selected</span>
      </div>
      <div className="px-4 divide-y divide-gray-100 dark:divide-gray-800">
        {rows.map((row) => (
          <Row key={row.label} label={row.label} value={row.value} icon={row.icon} />
        ))}
      </div>
    </div>
  );
}
