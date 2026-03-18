import { useState } from 'react';
import ComponentSelector from './components/ComponentSelector';
import UsageScenarioForm from './components/UsageScenarioForm';
import BottleneckVisualizer from './components/BottleneckVisualizer';
import UpgradeCard from './components/UpgradeCard';
import BuildSummary from './components/BuildSummary';
import { useBuildStore } from './store/buildStore';
import { detectBottlenecks, calculateOverallScore } from './logic/bottleneckDetection';
import { generateUpgradeRecommendations } from './logic/upgradeEngine';

type Step = 'components' | 'usage' | 'results';

export default function App() {
  const [step, setStep] = useState<Step>('components');
  const { build, analysisResult, hasAnalyzed, setAnalysisResult, setHasAnalyzed, resetBuild } = useBuildStore();

  const selectedCount = [
    build.cpu, build.gpu, build.motherboard, build.ram,
    build.storage, build.psu, build.monitor, build.cooler,
  ].filter(Boolean).length;

  function analyze() {
    const bottlenecks = detectBottlenecks(build);
    const overallScore = calculateOverallScore(bottlenecks);
    const recommendations = generateUpgradeRecommendations(build, bottlenecks);
    setAnalysisResult({
      overallScore,
      bottlenecks,
      recommendations,
      summary: bottlenecks.length === 0
        ? 'Your build is well-balanced for your target use case!'
        : `Found ${bottlenecks.length} issue${bottlenecks.length !== 1 ? 's' : ''} with ${bottlenecks.filter(b => b.severity === 'critical').length} critical bottleneck${bottlenecks.filter(b => b.severity === 'critical').length !== 1 ? 's' : ''}.`,
    });
    setHasAnalyzed(true);
    setStep('results');
  }

  const steps: { id: Step; label: string; icon: string }[] = [
    { id: 'components', label: 'Select Components', icon: '🔧' },
    { id: 'usage', label: 'Usage Scenario', icon: '🎯' },
    { id: 'results', label: 'Analysis', icon: '📊' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950 text-gray-900 dark:text-gray-100">
      {/* Header */}
      <header className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-indigo-600 dark:text-indigo-400 leading-none">
              ⚙️ SystemRig Upgrading Assurance
            </h1>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">PC Bottleneck Detector & Upgrade Advisor</p>
          </div>
          {hasAnalyzed && (
            <button
              onClick={() => { resetBuild(); setStep('components'); }}
              className="text-sm px-3 py-1.5 rounded-lg border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              🔄 Start Over
            </button>
          )}
        </div>
      </header>

      {/* Step indicator */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-5xl mx-auto px-4">
          <nav className="flex">
            {steps.map((s, i) => (
              <button
                key={s.id}
                onClick={() => { if (s.id !== 'results' || hasAnalyzed) setStep(s.id); }}
                disabled={s.id === 'results' && !hasAnalyzed}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors disabled:opacity-40 disabled:cursor-not-allowed ${
                  step === s.id
                    ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                <span>{s.icon}</span>
                <span className="hidden sm:inline">{s.label}</span>
                <span className="w-5 h-5 rounded-full bg-gray-100 dark:bg-gray-800 text-xs flex items-center justify-center text-gray-500 dark:text-gray-400">
                  {i + 1}
                </span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main content */}
      <main className="max-w-5xl mx-auto px-4 py-6">
        {step === 'components' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
                <h2 className="text-base font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center gap-2">
                  🔧 <span>Step 1: Select Your Current Components</span>
                </h2>
                <ComponentSelector />
              </div>
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {selectedCount}/8 components selected
                  {selectedCount < 2 && ' — select at least 2 to continue'}
                </p>
                <button
                  onClick={() => setStep('usage')}
                  disabled={selectedCount < 2}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors text-sm"
                >
                  Next: Usage Scenario →
                </button>
              </div>
            </div>
            <div className="lg:col-span-1">
              <BuildSummary build={build} />
            </div>
          </div>
        )}

        {step === 'usage' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
                <h2 className="text-base font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center gap-2">
                  🎯 <span>Step 2: What will you use this PC for?</span>
                </h2>
                <UsageScenarioForm />
              </div>
              <div className="flex items-center justify-between">
                <button
                  onClick={() => setStep('components')}
                  className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
                >
                  ← Back
                </button>
                <button
                  onClick={analyze}
                  disabled={!build.usage}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors text-sm"
                >
                  🔍 Analyze Build
                </button>
              </div>
            </div>
            <div className="lg:col-span-1">
              <BuildSummary build={build} />
            </div>
          </div>
        )}

        {step === 'results' && analysisResult && (
          <div className="space-y-6">
            {/* Summary banner */}
            <div className={`rounded-2xl p-5 border-2 ${
              analysisResult.overallScore >= 75
                ? 'bg-green-50 dark:bg-green-950 border-green-300 dark:border-green-700'
                : analysisResult.overallScore >= 50
                ? 'bg-orange-50 dark:bg-orange-950 border-orange-300 dark:border-orange-700'
                : 'bg-red-50 dark:bg-red-950 border-red-300 dark:border-red-700'
            }`}>
              <div className="flex items-center gap-3">
                <span className="text-3xl">
                  {analysisResult.overallScore >= 75 ? '✅' : analysisResult.overallScore >= 50 ? '⚠️' : '❌'}
                </span>
                <div>
                  <p className="font-bold text-lg text-gray-800 dark:text-gray-100">
                    {analysisResult.overallScore >= 75
                      ? 'Well-balanced build!'
                      : analysisResult.overallScore >= 50
                      ? 'Build has some issues'
                      : 'Significant bottlenecks detected'}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">{analysisResult.summary}</p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                {/* Bottleneck visualizer */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
                  <h2 className="text-base font-bold text-gray-800 dark:text-gray-100 mb-4 flex items-center gap-2">
                    📊 <span>Bottleneck Analysis</span>
                  </h2>
                  <BottleneckVisualizer
                    bottlenecks={analysisResult.bottlenecks}
                    overallScore={analysisResult.overallScore}
                  />
                </div>

                {/* Upgrade recommendations */}
                {analysisResult.recommendations.length > 0 && (
                  <div className="space-y-4">
                    <h2 className="text-base font-bold text-gray-800 dark:text-gray-100 flex items-center gap-2">
                      🚀 <span>Upgrade Recommendations</span>
                      <span className="text-xs font-normal text-gray-500 dark:text-gray-400">(sorted by priority)</span>
                    </h2>
                    {analysisResult.recommendations.map((rec, i) => (
                      <UpgradeCard key={rec.id} recommendation={rec} index={i} />
                    ))}
                  </div>
                )}

                {analysisResult.recommendations.length === 0 && (
                  <div className="bg-green-50 dark:bg-green-950 rounded-2xl border border-green-200 dark:border-green-800 p-6 text-center">
                    <p className="text-2xl mb-2">🎉</p>
                    <p className="font-semibold text-green-800 dark:text-green-200">No upgrades needed!</p>
                    <p className="text-sm text-green-600 dark:text-green-400 mt-1">Your build is well-matched for your usage scenario.</p>
                  </div>
                )}
              </div>

              <div className="lg:col-span-1">
                <BuildSummary build={build} />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 py-6 border-t border-gray-200 dark:border-gray-800 text-center text-xs text-gray-400 dark:text-gray-600">
        SystemRig Upgrading Assurance · PC Bottleneck & Upgrade Advisor
      </footer>
    </div>
  );
}
