
import { useBuildStore } from '../store/buildStore';
import type { UsageScenario } from '../types';

const scenarios: { value: UsageScenario; label: string; icon: string; description: string }[] = [
  { value: 'gaming_1080p_60', label: 'Gaming — 1080p 60Hz', icon: '🎯', description: 'Budget 1080p gaming, targeting stable 60 FPS' },
  { value: 'gaming_1080p_144', label: 'Gaming — 1080p 144Hz', icon: '🏎️', description: 'Competitive 1080p gaming at high frame rates' },
  { value: 'gaming_1440p_144', label: 'Gaming — 1440p 144Hz', icon: '🎮', description: 'High-fidelity 1440p with smooth frame rates' },
  { value: 'gaming_4k', label: 'Gaming — 4K', icon: '📺', description: 'Ultra-resolution 4K gaming experience' },
  { value: 'content_creation', label: 'Content Creation', icon: '🎨', description: 'Video editing, 3D rendering, and streaming' },
  { value: 'ai_ml', label: 'AI / ML Workloads', icon: '🤖', description: 'Local LLMs, image generation, model training' },
  { value: 'productivity', label: 'General Productivity', icon: '💼', description: 'Office work, browsing, light development' },
  { value: 'mixed', label: 'Mixed Use', icon: '🔀', description: 'Combination of gaming and creative work' },
];

export default function UsageScenarioForm() {
  const { build, setUsage } = useBuildStore();

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {scenarios.map((scenario) => {
        const isSelected = build.usage === scenario.value;
        return (
          <button
            key={scenario.value}
            type="button"
            onClick={() => setUsage(isSelected ? null : scenario.value)}
            className={`flex items-start gap-3 p-3 rounded-lg border-2 text-left transition-all ${
              isSelected
                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950 dark:border-indigo-400'
                : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800'
            }`}
          >
            <span className="text-2xl mt-0.5">{scenario.icon}</span>
            <div>
              <p className={`font-semibold text-sm ${isSelected ? 'text-indigo-700 dark:text-indigo-300' : 'text-gray-800 dark:text-gray-100'}`}>
                {scenario.label}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{scenario.description}</p>
            </div>
            {isSelected && (
              <span className="ml-auto text-indigo-600 dark:text-indigo-400 mt-0.5">✓</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
