import { motion, AnimatePresence } from 'framer-motion';
import { useSimulatorStore } from '../../state/store';

export function CallbackQueue() {
  const callbackQueue = useSimulatorStore((state) => state.callbackQueue);

  return (
    <div className="panel">
      <div className="panel-header">
        <span className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-dev-callback" />
          Callback Queue
        </span>
      </div>
      <div className="p-4 min-h-[100px]">
        <AnimatePresence>
          {callbackQueue.map((item, index) => (
            <motion.div
              key={`${item}-${index}`}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="bg-dev-callback/20 border border-dev-callback/30 rounded px-3 py-2 mb-2 font-mono text-sm"
            >
              {item}
            </motion.div>
          ))}
        </AnimatePresence>
        {callbackQueue.length === 0 && (
          <div className="text-xs text-gray-500 text-center py-4">
            Queue is empty
          </div>
        )}
      </div>
    </div>
  );
}