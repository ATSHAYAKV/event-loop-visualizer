import { parseJavaScript } from './parser';
import type { SimulationStep, StepType } from './types';

let stepCounter = 0;

function createStep(type: StepType, payload: SimulationStep['payload'], description: string): SimulationStep {
  return {
    id: `step-${++stepCounter}`,
    type,
    payload,
    timestamp: stepCounter,
    description,
  };
}

/**
 * Main simulation engine - generates ordered event loop simulation steps
 * Correctly models: sync code → microtasks → macrotasks → event loop ticks
 */
export function generateSimulation(code: string): SimulationStep[] {
  stepCounter = 0;
  const steps: SimulationStep[] = [];
  const parsed = parseJavaScript(code);

  if (!parsed.success) {
    steps.push(createStep('EXECUTION_START', { name: 'Error' }, `Parse error: ${parsed.error}`));
    return steps;
  }

  steps.push(createStep('EXECUTION_START', { name: 'main()' }, '📜 Script execution begins - Call Stack starts with main()'));

  const lines = code.split('\n');
  let awaitCallbackCounter = 0;
  let inAsyncFunction = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line || line.startsWith('//') || line === '}' || line === '};') {
      if (line === '}' && inAsyncFunction) {
        inAsyncFunction = false;
      }
      continue;
    }

    // ===== SYNC CONSOLE.LOG =====
    if (line.includes('console.log') && !line.includes('=>')) {
      const match = line.match(/console\.log\((.+?)\)/);
      if (match) {
        const content = match[1].replace(/['"`]/g, '').trim();
        
        steps.push(createStep('CALL_STACK_PUSH', { name: 'console.log()' }, '⬆️ Push console.log() onto Call Stack'));
        steps.push(createStep('CONSOLE_LOG', { value: content }, `🖨️ Execute console.log("${content}")`));
        steps.push(createStep('CALL_STACK_POP', { name: 'console.log()' }, '⬇️ Pop console.log() from Call Stack'));
      }
      continue;
    }

    // ===== SETTIMEOUT =====
    if (line.includes('setTimeout')) {
      const delayMatch = line.match(/setTimeout\(.*?,\s*(\d+)/);
      const delay = delayMatch ? parseInt(delayMatch[1]) : 0;
      const callbackId = `timer-${++awaitCallbackCounter}`;
      
      steps.push(createStep('CALL_STACK_PUSH', { name: 'setTimeout()' }, `⬆️ Push setTimeout(cb, ${delay}ms) to Call Stack`));
      steps.push(createStep('WEB_API_REGISTER', { name: `Timer (${delay}ms)`, callbackId, delay }, `⏱️ Browser Web API: Start ${delay}ms timer`));
      steps.push(createStep('CALL_STACK_POP', { name: 'setTimeout()' }, '⬇️ Pop setTimeout() - timer running in background'));
      
      // Timer completion (happens asynchronously)
      steps.push(createStep('WEB_API_COMPLETE', { name: `Timer (${delay}ms)`, callbackId }, `✅ Timer ${delay}ms complete - callback ready`));
      steps.push(createStep('CALLBACK_QUEUE_PUSH', { name: 'timeout callback', callbackId }, '📥 Timer callback moved to Callback Queue (Task Queue)'));
      continue;
    }

    // ===== PROMISE.RESOLVE().THEN() =====
    if (line.includes('Promise.resolve') && line.includes('.then')) {
      const promiseId = `promise-${++awaitCallbackCounter}`;
      
      steps.push(createStep('CALL_STACK_PUSH', { name: 'Promise.resolve()' }, '⬆️ Push Promise.resolve() to Call Stack'));
      steps.push(createStep('CALL_STACK_POP', { name: 'Promise.resolve()' }, '⬇️ Promise resolves immediately'));
      steps.push(createStep('MICROTASK_QUEUE_PUSH', { name: 'Promise.then()', callbackId: promiseId }, '🔬 .then() callback queued in Microtask Queue (HIGH priority)'));
      continue;
    }

    // ===== PROMISE.THEN() CHAINING =====
    if (line.includes('.then(') && !line.includes('Promise.resolve')) {
      const promiseId = `promise-${++awaitCallbackCounter}`;
      steps.push(createStep('MICROTASK_QUEUE_PUSH', { name: 'Promise.then()', callbackId: promiseId }, '🔬 Chained .then() callback queued in Microtask Queue'));
      continue;
    }

    // ===== ASYNC FUNCTION =====
    if (line.includes('async function')) {
      const match = line.match(/async function\s+(\w+)/);
      const funcName = match ? match[1] : 'anonymous';
      inAsyncFunction = true;
      steps.push(createStep('CALL_STACK_PUSH', { name: `${funcName}()` }, `⬆️ Push async function ${funcName}() to Call Stack`));
      continue;
    }

    // ===== AWAIT =====
    if (line.includes('await')) {
      const awaitId = `await-${++awaitCallbackCounter}`;
      steps.push(createStep('AWAIT_SUSPEND', { name: 'async function', callbackId: awaitId }, '⏸️ Await encountered - function suspended'));
      steps.push(createStep('MICROTASK_QUEUE_PUSH', { name: 'await resume', callbackId: awaitId }, '🔬 Await continuation queued in Microtask Queue'));
      continue;
    }

    // ===== FUNCTION CALL (like fetchData()) =====
    const funcCallMatch = line.match(/^(\w+)\(\)/);
    if (funcCallMatch && !line.includes('console.log') && !line.includes('setTimeout')) {
      steps.push(createStep('CALL_STACK_PUSH', { name: `${funcCallMatch[1]}()` }, `⬆️ Call ${funcCallMatch[1]}()`));
      continue;
    }
  }

  // ===== EVENT LOOP PROCESSING =====
  // This is where the magic happens - microtasks FIRST, then macrotasks
  
  const hasMicrotasks = steps.some(s => s.type === 'MICROTASK_QUEUE_PUSH');
  const hasCallbacks = steps.some(s => s.type === 'CALLBACK_QUEUE_PUSH');

  if (hasMicrotasks || hasCallbacks) {
    steps.push(createStep('EVENT_LOOP_TICK', { name: 'Event Loop' }, '🔄 Event Loop: Call Stack is empty, checking Microtask Queue first...'));

    // 1. Process ALL microtasks first (Promise callbacks, await resume)
    if (hasMicrotasks) {
      steps.push(createStep('EVENT_LOOP_TICK', { name: 'Event Loop' }, '🔬 Event Loop: Processing Microtask Queue (HIGH priority)'));
      
      const microtaskCount = steps.filter(s => s.type === 'MICROTASK_QUEUE_PUSH').length;
      for (let m = 0; m < microtaskCount; m++) {
        steps.push(createStep('MICROTASK_DEQUEUE', { name: 'microtask' }, '🔬 Dequeue microtask from Microtask Queue'));
        steps.push(createStep('CALL_STACK_PUSH', { name: 'microtask callback' }, '⬆️ Push microtask callback to Call Stack'));
        steps.push(createStep('CONSOLE_LOG', { value: 'Promise resolved' }, '🖨️ Execute microtask: Promise callback runs'));
        steps.push(createStep('CALL_STACK_POP', { name: 'microtask callback' }, '⬇️ Pop microtask callback - Call Stack empty again'));
      }
    }

    // 2. Then process ONE macrotask from Callback Queue
    if (hasCallbacks) {
      steps.push(createStep('EVENT_LOOP_TICK', { name: 'Event Loop' }, '📥 Event Loop: Now checking Callback Queue (Task Queue)'));
      
      const callbackCount = steps.filter(s => s.type === 'CALLBACK_QUEUE_PUSH').length;
      for (let c = 0; c < callbackCount; c++) {
        steps.push(createStep('QUEUE_DEQUEUE', { name: 'timeout callback', queue: 'callback' }, '📥 Dequeue from Callback Queue'));
        steps.push(createStep('CALL_STACK_PUSH', { name: 'timeout callback' }, '⬆️ Push timer callback to Call Stack'));
        steps.push(createStep('CONSOLE_LOG', { value: 'Timeout callback' }, '🖨️ Execute timer callback'));
        steps.push(createStep('CALL_STACK_POP', { name: 'timeout callback' }, '⬇️ Pop timer callback - Call Stack empty'));
      }
    }
  }

  // Final clean up - pop main() if still on stack
  steps.push(createStep('CALL_STACK_POP', { name: 'main()' }, '⬇️ Pop main() - Call Stack empty'));
  steps.push(createStep('EXECUTION_END', { name: 'main()' }, '✅ Script execution complete'));

  return steps;
}