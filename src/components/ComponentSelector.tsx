
import componentsData from '../data/components.json';
import { useBuildStore } from '../store/buildStore';
import type { CPU, GPU, Motherboard, RAM, Storage, PSU, Monitor, Cooler } from '../types';


interface SelectorConfig {
  label: string;
  icon: string;
  items: { id: string; label: string; data: CPU | GPU | Motherboard | RAM | Storage | PSU | Monitor | Cooler }[];
  currentId: string | null;
  onSelect: (id: string | null) => void;
}

export default function ComponentSelector() {
  const { build, setCpu, setGpu, setMotherboard, setRam, setStorage, setPsu, setMonitor, setCooler } = useBuildStore();

  const selectors: SelectorConfig[] = [
    {
      label: 'CPU',
      icon: '🔲',
      items: componentsData.cpus.map((c) => ({
        id: c.id,
        label: `${c.brand} ${c.model} — ${c.socket}, ${c.cores} cores, ${c.tdp}W`,
        data: c as CPU,
      })),
      currentId: build.cpu?.id ?? null,
      onSelect: (id) => {
        const found = componentsData.cpus.find((c) => c.id === id) ?? null;
        setCpu(found as CPU | null);
      },
    },
    {
      label: 'GPU',
      icon: '🎮',
      items: componentsData.gpus.map((g) => ({
        id: g.id,
        label: `${g.brand} ${g.model} — ${g.vram}GB VRAM, ${g.tdp}W`,
        data: g as GPU,
      })),
      currentId: build.gpu?.id ?? null,
      onSelect: (id) => {
        const found = componentsData.gpus.find((g) => g.id === id) ?? null;
        setGpu(found as GPU | null);
      },
    },
    {
      label: 'Motherboard',
      icon: '🖥️',
      items: componentsData.motherboards.map((m) => ({
        id: m.id,
        label: `${m.brand} ${m.model} — ${m.chipset}, ${m.socket}, PCIe ${m.pcieVersion}`,
        data: m as Motherboard,
      })),
      currentId: build.motherboard?.id ?? null,
      onSelect: (id) => {
        const found = componentsData.motherboards.find((m) => m.id === id) ?? null;
        setMotherboard(found as Motherboard | null);
      },
    },
    {
      label: 'RAM',
      icon: '💾',
      items: componentsData.rams.map((r) => ({
        id: r.id,
        label: `${r.brand} ${r.model} — ${r.capacity}GB ${r.type} @ ${r.speed}MHz`,
        data: r as RAM,
      })),
      currentId: build.ram?.id ?? null,
      onSelect: (id) => {
        const found = componentsData.rams.find((r) => r.id === id) ?? null;
        setRam(found as RAM | null);
      },
    },
    {
      label: 'Storage',
      icon: '💽',
      items: componentsData.storages.map((s) => ({
        id: s.id,
        label: `${s.brand} ${s.model} — ${s.capacity >= 1000 ? `${s.capacity / 1000}TB` : `${s.capacity}GB`} ${s.type} (${s.interface})`,
        data: s as Storage,
      })),
      currentId: build.storage?.id ?? null,
      onSelect: (id) => {
        const found = componentsData.storages.find((s) => s.id === id) ?? null;
        setStorage(found as Storage | null);
      },
    },
    {
      label: 'PSU',
      icon: '⚡',
      items: componentsData.psus.map((p) => ({
        id: p.id,
        label: `${p.brand} ${p.model} — ${p.wattage}W ${p.efficiency}`,
        data: p as PSU,
      })),
      currentId: build.psu?.id ?? null,
      onSelect: (id) => {
        const found = componentsData.psus.find((p) => p.id === id) ?? null;
        setPsu(found as PSU | null);
      },
    },
    {
      label: 'Monitor',
      icon: '🖱️',
      items: componentsData.monitors.map((m) => ({
        id: m.id,
        label: `${m.brand} ${m.model} — ${m.resolution} ${m.refreshRate}Hz ${m.adaptiveSync !== 'None' ? `(${m.adaptiveSync})` : ''}`,
        data: m as Monitor,
      })),
      currentId: build.monitor?.id ?? null,
      onSelect: (id) => {
        const found = componentsData.monitors.find((m) => m.id === id) ?? null;
        setMonitor(found as Monitor | null);
      },
    },
    {
      label: 'Cooler',
      icon: '❄️',
      items: componentsData.coolers.map((c) => ({
        id: c.id,
        label: `${c.brand} ${c.model} — ${c.type}, ${c.tdpCapacity}W TDP capacity`,
        data: c as Cooler,
      })),
      currentId: build.cooler?.id ?? null,
      onSelect: (id) => {
        const found = componentsData.coolers.find((c) => c.id === id) ?? null;
        setCooler(found as Cooler | null);
      },
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {selectors.map((sel) => (
        <div key={sel.label} className="flex flex-col gap-1">
          <label className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
            <span>{sel.icon}</span>
            {sel.label}
          </label>
          <select
            className="w-full px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-100 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            value={sel.currentId ?? ''}
            onChange={(e) => sel.onSelect(e.target.value || null)}
          >
            <option value="">— Select {sel.label} —</option>
            {sel.items.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}
