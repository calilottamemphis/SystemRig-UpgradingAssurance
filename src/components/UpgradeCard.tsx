
import type { UpgradeRecommendation } from '../types';

interface Props {
  recommendation: UpgradeRecommendation;
  index: number;
}

const priorityConfig = {
  high:   { label: 'High Priority',   badgeClass: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300',     borderClass: 'border-red-300 dark:border-red-700',     icon: '⬆️' },
  medium: { label: 'Medium Priority', badgeClass: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300', borderClass: 'border-yellow-300 dark:border-yellow-700', icon: '➡️' },
  low:    { label: 'Low Priority',    badgeClass: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300',   borderClass: 'border-blue-300 dark:border-blue-700',   icon: '⬇️' },
};

export default function UpgradeCard({ recommendation, index }: Props) {
  const cfg = priorityConfig[recommendation.priority];

  return (
    <div className={`rounded-xl border-2 ${cfg.borderClass} bg-white dark:bg-gray-900 overflow-hidden`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-gray-100 dark:border-gray-800">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-800 text-sm font-bold text-gray-600 dark:text-gray-300 flex-shrink-0">
            {index + 1}
          </div>
          <div>
            <p className="font-bold text-gray-800 dark:text-gray-100 leading-tight">{recommendation.title}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">Component: {recommendation.component}</p>
          </div>
        </div>
        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold whitespace-nowrap flex-shrink-0 ${cfg.badgeClass}`}>
          {cfg.icon} {cfg.label}
        </span>
      </div>

      {/* Body */}
      <div className="px-5 py-4 space-y-3">
        <p className="text-sm text-gray-600 dark:text-gray-400">{recommendation.reason}</p>

        {/* Suggestions */}
        <div>
          <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1.5 uppercase tracking-wide">Suggested Upgrades</p>
          <ul className="space-y-1.5">
            {recommendation.suggestions.map((s, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700 dark:text-gray-300">
                <span className="text-indigo-500 mt-0.5 flex-shrink-0">▸</span>
                {s}
              </li>
            ))}
          </ul>
        </div>

        {/* Estimated gain */}
        <div className="flex items-center gap-2 pt-1">
          <span className="text-xs text-gray-500 dark:text-gray-400">Expected gain:</span>
          <span className="text-xs font-semibold text-green-700 dark:text-green-400 bg-green-50 dark:bg-green-950 px-2 py-0.5 rounded-full">
            {recommendation.estimatedGain}
          </span>
        </div>
      </div>
    </div>
  );
}
