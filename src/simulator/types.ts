// ============================================
// Simulation Step Types
// ============================================

export type StepType = 
  | 'CALL_STACK_PUSH'      // Function pushed to call stack
  | 'CALL_STACK_POP'       // Function popped from call stack
  | 'CONSOLE_LOG'          // console.log() execution
  | 'WEB_API_REGISTER'     // Register timer/fetch/etc
  | 'WEB_API_COMPLETE'     // Web API finished, callback ready
  | 'CALLBACK_QUEUE_PUSH'  // Callback added to callback queue
  | 'MICROTASK_QUEUE_PUSH' // Microtask added to microtask queue
  | 'QUEUE_DEQUEUE'        // Item removed from queue
  | 'MICROTASK_DEQUEUE'    // Microtask removed from queue
  | 'EVENT_LOOP_TICK'      // Event loop cycle marker
  | 'AWAIT_SUSPEND'        // async function suspended at await
  | 'AWAIT_RESUME'         // async function resumed after await
  | 'EXECUTION_START'      // Script execution begins
  | 'EXECUTION_END';       // Script execution completes

export interface SimulationStep {
  id: string;
  type: StepType;
  payload: {
    name?: string;          // Function/variable name
    value?: string;         // Console output value
    queue?: 'callback' | 'microtask';
    callbackId?: string;    // For tracking specific callbacks
    delay?: number;         // setTimeout delay
    frameId?: string;       // Unique frame identifier
  };
  timestamp: number;       // Logical timestamp (not real time)
  description: string;     // Human-readable description
}

export interface SimulationState {
  steps: SimulationStep[];
  currentStepIndex: number;
  isRunning: boolean;
  totalSteps: number;
}

// AST Node types we care about
export type AsyncOperationType = 
  | 'setTimeout'
  | 'Promise.then'
  | 'Promise.catch'
  | 'Promise.resolve'
  | 'await'
  | 'console.log';