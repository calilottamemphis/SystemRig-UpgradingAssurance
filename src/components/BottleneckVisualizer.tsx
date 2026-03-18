
import type { BottleneckIssue, BottleneckSeverity } from '../types';

interface Props {
  bottlenecks: BottleneckIssue[];
  overallScore: number;
}

const severityConfig: Record<BottleneckSeverity, { label: string; barColor: string; badgeClass: string; icon: string }> = {
  critical: { label: 'Critical', barColor: 'bg-red-500', badgeClass: 'bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300', icon: '🔴' },
  warning:  { label: 'Warning',  barColor: 'bg-orange-400', badgeClass: 'bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-300', icon: '🟠' },
  info:     { label: 'Info',     barColor: 'bg-yellow-400', badgeClass: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300', icon: '🟡' },
  ok:       { label: 'OK',       barColor: 'bg-green-500', badgeClass: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300', icon: '🟢' },
};

function ScoreRing({ score }: { score: number }) {
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const progress = ((100 - score) / 100) * circumference;
  const color = score >= 75 ? '#22c55e' : score >= 50 ? '#f97316' : '#ef4444';

  return (
    <div className="relative w-28 h-28 flex-shrink-0">
      <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
        <circle cx="50" cy="50" r={radius} fill="none" stroke="#e5e7eb" strokeWidth="10" />
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={progress}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.6s ease' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-2xl font-bold" style={{ color }}>{score}</span>
        <span className="text-xs text-gray-500 dark:text-gray-400">/ 100</span>
      </div>
    </div>
  );
}

export default function BottleneckVisualizer({ bottlenecks, overallScore }: Props) {
  const criticalCount = bottlenecks.filter((b) => b.severity === 'critical').length;
  const warningCount = bottlenecks.filter((b) => b.severity === 'warning').length;

  return (
    <div className="space-y-4">
      {/* Overall score row */}
      <div className="flex items-center gap-6 p-4 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
        <ScoreRing score={overallScore} />
        <div>
          <p className="text-lg font-bold text-gray-800 dark:text-gray-100">Build Health Score</p>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {criticalCount} critical issue{criticalCount !== 1 ? 's' : ''} · {warningCount} warning{warningCount !== 1 ? 's' : ''} · {bottlenecks.length} total
          </p>
          {bottlenecks.length === 0 && (
            <p className="text-sm text-green-600 dark:text-green-400 mt-1 font-medium">✅ No bottlenecks detected — great build balance!</p>
          )}
        </div>
      </div>

      {/* Bottleneck bars */}
      {bottlenecks.length > 0 && (
        <div className="space-y-3">
          {bottlenecks.map((issue) => {
            const cfg = severityConfig[issue.severity];
            return (
              <div key={issue.id} className="rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2 bg-white dark:bg-gray-900">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{cfg.icon}</span>
                    <span className="font-semibold text-sm text-gray-800 dark:text-gray-100">{issue.title}</span>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cfg.badgeClass}`}>
                    {issue.component} · {cfg.label}
                  </span>
                </div>
                {/* Progress bar */}
                <div className="h-1.5 bg-gray-200 dark:bg-gray-700">
                  <div
                    className={`h-full ${cfg.barColor} transition-all duration-700`}
                    style={{ width: `${issue.score}%` }}
                  />
                </div>
                <div className="px-4 py-2 bg-gray-50 dark:bg-gray-800">
                  <p className="text-xs text-gray-600 dark:text-gray-400">{issue.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
