import { useSimulatorStore } from '../../state/store';
import { useSimulator } from '../../hooks/useSimulator';

export function ExecutionControls() {
  const { speed, setSpeed, status, simulationSteps } = useSimulatorStore();
  const { play, pause, reset, stepForward } = useSimulator();

  const hasSteps = simulationSteps.length > 0;

  return (
    <div className="panel p-4">
      <div className="flex items-center gap-4 flex-wrap">
        {/* Play/Pause */}
        <button
          onClick={() => {
            if (status === 'running') {
              pause();
            } else {
              play();
            }
          }}
          disabled={!hasSteps}
          className="w-10 h-10 rounded-full bg-dev-accent hover:bg-dev-accent-hover disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors text-white"
        >
          {status === 'running' ? '⏸' : '▶'}
        </button>

        {/* Step Controls */}
        <div className="flex gap-2">
          <button
            onClick={reset}
            disabled={!hasSteps}
            className="px-3 py-1 rounded bg-dev-panel hover:bg-dev-border/50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-sm"
          >
            ⏮ Reset
          </button>
          <button
            onClick={stepForward}
            disabled={!hasSteps || status === 'running'}
            className="px-3 py-1 rounded bg-dev-panel hover:bg-dev-border/50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors text-sm"
          >
            ⏭ Step
          </button>
        </div>

        {/* Speed Control */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400">Speed:</span>
          <input
            type="range"
            min="0.25"
            max="4"
            step="0.25"
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="w-24 h-1 bg-dev-border rounded-lg appearance-none cursor-pointer"
          />
          <span className="text-xs font-mono text-gray-400 w-8">{speed}x</span>
        </div>

        {/* Status */}
        <span className="text-xs text-gray-400 capitalize ml-auto">
          {status}
        </span>
      </div>
    </div>
  );
}