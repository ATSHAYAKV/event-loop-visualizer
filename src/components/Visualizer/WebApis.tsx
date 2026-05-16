import { motion, AnimatePresence } from 'framer-motion';
import { useSimulatorStore } from '../../state/store';

export function WebApis() {
  const webApis = useSimulatorStore((state) => state.webApis);

  return (
    <div className="panel">
      <div className="panel-header">
        <span className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-dev-webapi animate-pulse" />
          Web APIs (Browser)
        </span>
        <span className="text-xs text-gray-500 ml-auto">
          {webApis.length} active
        </span>
      </div>
      <div className="p-4 min-h-[80px] flex flex-wrap gap-2">
        <AnimatePresence mode="popLayout">
          {webApis.map((api) => (
            <motion.div
              key={api.id}
              layout
              initial={{ opacity: 0, scale: 0.8, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 10, transition: { duration: 0.3 } }}
              className="bg-dev-webapi/20 border border-dev-webapi/30 rounded-lg px-4 py-3 font-mono text-sm relative group"
            >
              <div className="flex items-center gap-2">
                <span className="text-lg">⏱️</span>
                <div>
                  <div className="text-dev-webapi font-semibold">{api.name}</div>
                  {api.remaining > 0 && (
                    <div className="text-xs text-gray-400 mt-0.5">
                      Remaining: <span className="text-dev-webapi">{api.remaining}ms</span>
                    </div>
                  )}
                  {api.remaining === 0 && (
                    <div className="text-xs text-green-400 mt-0.5">Complete ✅</div>
                  )}
                </div>
              </div>
              {/* Progress bar */}
              {api.remaining > 0 && (
                <div className="mt-2 h-1 bg-dev-border rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-dev-webapi rounded-full"
                    initial={{ width: '0%' }}
                    animate={{ width: '100%' }}
                    transition={{ duration: api.remaining / 1000, ease: 'linear' }}
                  />
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
        {webApis.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-xs text-gray-500 w-full text-center py-4"
          >
            No active Web APIs
            <br />
            <span className="text-gray-600">Timers appear here while running</span>
          </motion.div>
        )}
      </div>
    </div>
  );
}