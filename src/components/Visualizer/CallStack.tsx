import { motion, AnimatePresence } from 'framer-motion';
import { useSimulatorStore } from '../../state/store';

export function CallStack() {
  const callStack = useSimulatorStore((state) => state.callStack);

  return (
    <div className="panel">
      <div className="panel-header">
        <span className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-dev-stack" />
          Call Stack
        </span>
      </div>
      <div className="p-4 min-h-[100px]">
        <AnimatePresence>
          {callStack.map((frame, index) => (
            <motion.div
              key={`${frame}-${index}`}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.3 }}
              className="bg-dev-stack/20 border border-dev-stack/30 rounded px-3 py-2 mb-2 font-mono text-sm"
            >
              {frame}
            </motion.div>
          ))}
        </AnimatePresence>
        {callStack.length === 0 && (
          <div className="text-xs text-gray-500 text-center py-4">
            Call stack is empty
          </div>
        )}
      </div>
    </div>
  );
}