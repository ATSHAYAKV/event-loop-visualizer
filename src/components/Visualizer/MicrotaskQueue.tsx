import { motion, AnimatePresence } from 'framer-motion';
import { useSimulatorStore } from '../../state/store';

export function MicrotaskQueue() {
  const microtaskQueue = useSimulatorStore((state) => state.microtaskQueue);

  return (
    <div className="panel">
      <div className="panel-header">
        <span className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-dev-microtask" />
          Microtask Queue
        </span>
      </div>
      <div className="p-4 min-h-[100px]">
        <AnimatePresence>
          {microtaskQueue.map((item, index) => (
            <motion.div
              key={`${item}-${index}`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-dev-microtask/20 border border-dev-microtask/30 rounded px-3 py-2 mb-2 font-mono text-sm"
            >
              {item}
            </motion.div>
          ))}
        </AnimatePresence>
        {microtaskQueue.length === 0 && (
          <div className="text-xs text-gray-500 text-center py-4">
            Queue is empty
          </div>
        )}
      </div>
    </div>
  );
}