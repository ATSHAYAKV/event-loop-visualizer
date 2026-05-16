import { useSimulatorStore } from '../../state/store';

export function ConsolePanel() {
  const consoleOutput = useSimulatorStore((state) => state.consoleOutput);

  return (
    <div className="h-full flex flex-col">
      <div className="panel-header">
        <span>Console</span>
      </div>
      <div className="flex-1 overflow-y-auto p-4 font-mono text-sm">
        {consoleOutput.map((entry, index) => (
          <div
            key={index}
            className={`py-1 ${
              entry.type === 'error' 
                ? 'text-dev-error' 
                : entry.type === 'warn'
                ? 'text-dev-warning'
                : 'text-dev-text'
            }`}
          >
            <span className="text-gray-500 mr-2">&gt;</span>
            {entry.message}
          </div>
        ))}
        {consoleOutput.length === 0 && (
          <div className="text-gray-500 text-center py-4">
            Run code to see output
          </div>
        )}
      </div>
    </div>
  );
}