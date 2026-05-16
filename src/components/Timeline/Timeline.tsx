import { useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useSimulatorStore } from '../../state/store';
import type { SimulationStep, StepType } from '../../simulator/types';

const stepColors: Record<StepType, string> = {
  CALL_STACK_PUSH: 'bg-dev-stack',
  CALL_STACK_POP: 'bg-dev-stack/60',
  CONSOLE_LOG: 'bg-blue-500',
  WEB_API_REGISTER: 'bg-dev-webapi',
  WEB_API_COMPLETE: 'bg-dev-webapi/60',
  CALLBACK_QUEUE_PUSH: 'bg-dev-callback',
  MICROTASK_QUEUE_PUSH: 'bg-dev-microtask',
  QUEUE_DEQUEUE: 'bg-dev-callback/60',
  MICROTASK_DEQUEUE: 'bg-dev-microtask/60',
  EVENT_LOOP_TICK: 'bg-orange-500',
  AWAIT_SUSPEND: 'bg-yellow-500',
  AWAIT_RESUME: 'bg-green-500',
  EXECUTION_START: 'bg-gray-500',
  EXECUTION_END: 'bg-gray-700',
};

const stepLabels: Record<StepType, string> = {
  CALL_STACK_PUSH: 'Push',
  CALL_STACK_POP: 'Pop',
  CONSOLE_LOG: 'Log',
  WEB_API_REGISTER: 'Timer',
  WEB_API_COMPLETE: 'Done',
  CALLBACK_QUEUE_PUSH: 'CB Queue',
  MICROTASK_QUEUE_PUSH: 'μTask',
  QUEUE_DEQUEUE: 'Deq CB',
  MICROTASK_DEQUEUE: 'Deq μT',
  EVENT_LOOP_TICK: 'Loop',
  AWAIT_SUSPEND: 'Await',
  AWAIT_RESUME: 'Resume',
  EXECUTION_START: 'Start',
  EXECUTION_END: 'End',
};

export function Timeline() {
  const { simulationSteps, currentStep } = useSimulatorStore();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to current step
  useEffect(() => {
    if (scrollRef.current && simulationSteps.length > 0) {
      const stepElement = scrollRef.current.children[currentStep] as HTMLElement;
      if (stepElement) {
        stepElement.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  }, [currentStep, simulationSteps.length]);

  if (simulationSteps.length === 0) {
    return (
      <div className="panel">
        <div className="panel-header">Execution Timeline</div>
        <div className="p-4 text-xs text-gray-500 text-center">
          Run code to see the execution timeline
        </div>
      </div>
    );
  }

  return (
    <div className="panel">
      <div className="panel-header flex items-center justify-between">
        <span>Execution Timeline</span>
        <span className="text-xs text-gray-500">
          Step {currentStep} / {simulationSteps.length}
        </span>
      </div>
      
      {/* Legend */}
      <div className="flex gap-3 px-4 py-2 border-b border-dev-border text-[10px] overflow-x-auto">
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-dev-stack" /> Stack
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-dev-microtask" /> Microtask
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-dev-callback" /> Callback
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-dev-webapi" /> Web API
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-orange-500" /> Event Loop
        </span>
      </div>

      {/* Timeline blocks */}
      <div 
        ref={scrollRef}
        className="flex gap-1 p-3 overflow-x-auto overflow-y-hidden"
        style={{ minHeight: '70px' }}
      >
        {simulationSteps.map((step, index) => (
          <motion.div
            key={step.id}
            initial={{ opacity: 0, scaleY: 0 }}
            animate={{ 
              opacity: 1, 
              scaleY: 1,
              scale: index === currentStep - 1 ? 1.15 : 1,
            }}
            transition={{ duration: 0.2 }}
            className={`
              relative flex-shrink-0 w-8 h-12 rounded-md cursor-pointer
              transition-all duration-200
              ${stepColors[step.type] || 'bg-gray-600'}
              ${index === currentStep - 1 
                ? 'ring-2 ring-white shadow-lg shadow-white/20' 
                : 'opacity-60 hover:opacity-100'
              }
              ${index < currentStep - 1 ? 'opacity-90' : ''}
            `}
            title={`Step ${index + 1}: ${step.description}`}
          >
            {/* Step number */}
            <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-[9px] text-gray-500 font-mono">
              {index + 1}
            </span>
            
            {/* Step label */}
            <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 text-[8px] text-white/80 font-mono whitespace-nowrap">
              {stepLabels[step.type]}
            </span>

            {/* Current step indicator line */}
            {index === currentStep - 1 && (
              <motion.div
                layoutId="currentIndicator"
                className="absolute -bottom-5 left-1/2 -translate-x-1/2 w-1 h-1 bg-white rounded-full"
              />
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}