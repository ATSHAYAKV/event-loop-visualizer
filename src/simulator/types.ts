export type StepType = 
  | 'CALL_STACK_PUSH'
  | 'CALL_STACK_POP'
  | 'CONSOLE_LOG'
  | 'WEB_API_REGISTER'
  | 'WEB_API_COMPLETE'
  | 'CALLBACK_QUEUE_PUSH'
  | 'CALLBACK_QUEUE_POP'
  | 'MICROTASK_QUEUE_PUSH'
  | 'MICROTASK_QUEUE_POP'
  | 'EVENT_LOOP_TICK'
  | 'AWAIT_SUSPEND'
  | 'AWAIT_RESUME'
  | 'ASYNC_FUNCTION_START'
  | 'ASYNC_FUNCTION_END'
  | 'PROMISE_CREATE'
  | 'PROMISE_RESOLVE'
  | 'PROMISE_THEN_REGISTER'
  | 'EXECUTION_START'
  | 'EXECUTION_END';

export interface SimulationStep {
  id: string;
  type: StepType;
  payload: {
    name?: string;
    value?: string;
    queue?: 'callback' | 'microtask';
    callbackId?: string;
    delay?: number;
    frameId?: string;
    promiseId?: string;
    functionName?: string;
  };
  timestamp: number;
  description: string;
}

export interface SimulationContext {
  steps: SimulationStep[];
  callStack: string[];
  webApis: Array<{ name: string; id: string; remaining: number }>;
  callbackQueue: string[];
  microtaskQueue: string[];
  consoleOutput: Array<{ type: string; message: string }>;
}