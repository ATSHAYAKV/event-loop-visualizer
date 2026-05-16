import { EditorPanel } from './Editor/EditorPanel';
import { CallStack } from './Visualizer/CallStack';
import { WebApis } from './Visualizer/WebApis';
import { CallbackQueue } from './Visualizer/CallbackQueue';
import { MicrotaskQueue } from './Visualizer/MicrotaskQueue';
import { ConsolePanel } from './Console/ConsolePanel';
import { ExecutionControls } from './Controls/ExecutionControls';
import { Timeline } from './Timeline/Timeline';

export function Layout() {
  return (
    <div className="h-screen flex flex-col bg-dev-bg text-dev-text">
      {/* Top bar */}
      <header className="h-10 bg-dev-panel border-b border-dev-border flex items-center px-4 gap-4 flex-shrink-0">
        <h1 className="text-sm font-semibold text-white tracking-wide">
          Event Loop Visualizer
        </h1>
        <div className="flex items-center gap-2 ml-auto">
          <span className="w-3 h-3 rounded-full bg-red-500" />
          <span className="w-3 h-3 rounded-full bg-yellow-500" />
          <span className="w-3 h-3 rounded-full bg-green-500" />
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Left Panel - Editor & Console */}
        <div className="w-1/2 min-w-[400px] border-r border-dev-border flex flex-col">
          <div className="flex-1 min-h-0">
            <EditorPanel />
          </div>
          <div className="h-1/3 border-t border-dev-border">
            <ConsolePanel />
          </div>
        </div>

        {/* Right Panel - Visualization */}
        <div className="w-1/2 flex flex-col p-4 gap-3 overflow-y-auto">
          {/* Controls */}
          <ExecutionControls />

          {/* Call Stack */}
          <CallStack />

          {/* Web APIs */}
          <WebApis />

          {/* Queues */}
          <div className="grid grid-cols-2 gap-3">
            <MicrotaskQueue />
            <CallbackQueue />
          </div>

          {/* Timeline */}
          <div className="mt-auto">
            <Timeline />
          </div>
        </div>
      </div>

      {/* Bottom Status Bar */}
      <footer className="h-6 bg-dev-accent/10 border-t border-dev-border flex items-center px-4 flex-shrink-0">
        <span className="text-xs text-gray-400">Ready</span>
        <span className="ml-auto text-xs text-gray-400">Event Loop Visualizer v0.1.0</span>
      </footer>
    </div>
  );
}