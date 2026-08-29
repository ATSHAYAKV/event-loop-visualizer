import { parseJavaScript } from './parser';
import type { SimulationStep, StepType } from './types';

let stepCounter = 0;
let callbackCounter = 0;
let promiseCounter = 0;

function createStep(
  type: StepType,
  payload: SimulationStep['payload'],
  description: string
): SimulationStep {
  return {
    id: `step-${++stepCounter}`,
    type,
    payload,
    timestamp: stepCounter,
    description,
  };
}

/**
 * Extract console.log values from any node's body
 * Returns array of strings that would be logged
 */
/**
 * Extract console.log values from callback bodies
 * Handles both block bodies and expression bodies
 */
function extractConsoleLogs(node: any): string[] {
  const logs: string[] = [];
  
  if (!node) return logs;
  
  // Direct console.log call
  if (node.type === 'CallExpression' &&
      node.callee?.object?.name === 'console' &&
      node.callee?.property?.name === 'log') {
    const args = node.arguments.map((arg: any) => evaluateExpression(arg)).join(' ');
    logs.push(args);
    return logs;
  }
  
  // ExpressionStatement wrapping a console.log
  if (node.type === 'ExpressionStatement' &&
      node.expression?.type === 'CallExpression' &&
      node.expression?.callee?.object?.name === 'console' &&
      node.expression?.callee?.property?.name === 'log') {
    const args = node.expression.arguments.map((arg: any) => evaluateExpression(arg)).join(' ');
    logs.push(args);
    return logs;
  }
  
  // Arrow function with expression body: () => console.log('X')
  if (node.type === 'ArrowFunctionExpression' && node.body?.type !== 'BlockStatement') {
    logs.push(...extractConsoleLogs(node.body));
    return logs;
  }
  
  // Arrow function with block body: () => { console.log('X'); }
  if (node.type === 'ArrowFunctionExpression' && node.body?.type === 'BlockStatement') {
    if (Array.isArray(node.body.body)) {
      node.body.body.forEach((stmt: any) => {
        logs.push(...extractConsoleLogs(stmt));
      });
    }
    return logs;
  }
  
  // BlockStatement: { console.log('X'); }
  if (node.type === 'BlockStatement' && Array.isArray(node.body)) {
    node.body.forEach((stmt: any) => {
      logs.push(...extractConsoleLogs(stmt));
    });
    return logs;
  }
  
  // Generic recursive fallback
  if (Array.isArray(node.body)) {
    node.body.forEach((child: any) => {
      logs.push(...extractConsoleLogs(child));
    });
  } else if (node.body) {
    logs.push(...extractConsoleLogs(node.body));
  }
  
  return logs;
}

/**
 * Evaluate simple expressions to get actual values
 */
function evaluateExpression(node: any): string {
  if (!node) return 'undefined';
  
  switch (node.type) {
    case 'Literal':
      return String(node.value);
    case 'TemplateLiteral':
      return node.quasis.map((q: any) => q.value.cooked).join('');
    case 'Identifier':
      return node.name;
    case 'BinaryExpression':
      return `${evaluateExpression(node.left)} ${node.operator} ${evaluateExpression(node.right)}`;
    case 'CallExpression':
      const calleeName = node.callee?.name || node.callee?.property?.name || 'fn';
      const args = node.arguments?.map((arg: any) => evaluateExpression(arg)).join(', ') || '';
      return `${calleeName}(${args})`;
    case 'MemberExpression':
      return node.property?.name || node.property?.value || 'prop';
    case 'ArrowFunctionExpression':
      return '() => {}';
    default:
      return node.name || node.value || node.type;
  }
}

/**
 * Walk the AST and generate simulation steps
 */
function walkNode(node: any, context: any) {
  if (!node) return;

  switch (node.type) {
    case 'Program':
      node.body?.forEach((child: any) => walkNode(child, context));
      break;

    case 'BlockStatement':
      node.body?.forEach((child: any) => walkNode(child, context));
      break;

    case 'ExpressionStatement':
      const expr = node.expression;
      
      // console.log(...)
      if (expr?.callee?.object?.name === 'console' && expr?.callee?.property?.name === 'log') {
        const args = expr.arguments.map((arg: any) => evaluateExpression(arg)).join(' ');
        context.steps.push(createStep('CALL_STACK_PUSH', { name: 'console.log()' }, `⬆️ Push console.log() to Call Stack`));
        context.steps.push(createStep('CONSOLE_LOG', { value: args }, `🖨️ Console: ${args}`));
        context.steps.push(createStep('CALL_STACK_POP', { name: 'console.log()' }, `⬇️ Pop console.log() from Call Stack`));
      }
      // setTimeout(...)
      else if (expr?.callee?.name === 'setTimeout') {
        handleSetTimeout(expr, context);
      }
      // Promise.resolve().then(...)
      else if (expr?.callee?.object?.name === 'Promise') {
        handlePromise(expr, context);
      }
      // .then(...)
      else if (expr?.callee?.property?.name === 'then') {
        handleThenChain(expr, context);
      }
      // Regular function call
      else if (expr?.callee?.name && expr?.type === 'CallExpression') {
        const funcName = expr.callee.name;
        context.steps.push(createStep('CALL_STACK_PUSH', { name: `${funcName}()`, functionName: funcName }, `⬆️ Call ${funcName}()`));
        context.steps.push(createStep('CALL_STACK_POP', { name: `${funcName}()`, functionName: funcName }, `⬇️ Return from ${funcName}()`));
      }
      break;

    case 'FunctionDeclaration':
      if (node.async) {
        context.steps.push(createStep('ASYNC_FUNCTION_START', { functionName: node.id?.name }, `📦 Define async function ${node.id?.name}()`));
      } else {
        context.steps.push(createStep('CALL_STACK_PUSH', { name: `function ${node.id?.name}()` }, `📦 Define function ${node.id?.name}()`));
        context.steps.push(createStep('CALL_STACK_POP', { name: `function ${node.id?.name}()` }, `⬇️ Function definition hoisted`));
      }
      break;
  }
}

/**
 * Handle setTimeout - extracts callback body logs
 */
function handleSetTimeout(callNode: any, context: any) {
  const delayArg = callNode.arguments?.[1];
  const delay = delayArg?.value ?? 0;
  const callbackId = `timer-${++callbackCounter}`;
  
  // IMPORTANT: Extract what the callback will log
  const callbackNode = callNode.arguments?.[0];
  const callbackLogs = extractConsoleLogs(callbackNode);
  
  context.steps.push(createStep('CALL_STACK_PUSH', { name: 'setTimeout()' }, `⬆️ Push setTimeout(cb, ${delay}ms) to Call Stack`));
  context.steps.push(createStep('WEB_API_REGISTER', { name: `Timer (${delay}ms)`, callbackId, delay }, `⏱️ Web API: Start ${delay}ms timer`));
  context.steps.push(createStep('CALL_STACK_POP', { name: 'setTimeout()' }, `⬇️ Pop setTimeout() - timer running in background`));
  context.steps.push(createStep('WEB_API_COMPLETE', { name: `Timer (${delay}ms)`, callbackId }, `✅ Timer ${delay}ms complete`));
  context.steps.push(createStep('CALLBACK_QUEUE_PUSH', { name: 'timeout callback', callbackId }, `📥 Timer callback → Callback Queue`));
  
  context.callbackQueue = context.callbackQueue || [];
  context.callbackQueue.push({ name: 'timeout callback', id: callbackId });

  // Store callback logs for later execution
  context.callbackLogs = context.callbackLogs || {};
  context.callbackLogs[callbackId] = callbackLogs;
  console.log('DEBUG setTimeout logs:', callbackId, callbackLogs);
}

/**
 * Handle Promise.resolve() calls
 */
function handlePromise(callNode: any, context: any) {
  const promiseId = `promise-${++promiseCounter}`;
  
  context.steps.push(createStep('CALL_STACK_PUSH', { name: 'Promise.resolve()' }, `⬆️ Push Promise.resolve() to Call Stack`));
  context.steps.push(createStep('PROMISE_CREATE', { promiseId }, `📦 Create resolved Promise`));
  context.steps.push(createStep('CALL_STACK_POP', { name: 'Promise.resolve()' }, `⬇️ Pop Promise.resolve()`));
}

/**
 * Handle .then() chains
 */
function handleThenChain(callNode: any, context: any) {
  const promiseId = `promise-${++promiseCounter}`;
  
  // Extract what the .then callback will log
  const thenCallback = callNode.arguments?.[0];
  const thenLogs = extractConsoleLogs(thenCallback);
  
  context.steps.push(createStep('PROMISE_THEN_REGISTER', { promiseId }, `🔗 Register .then() callback`));
  context.steps.push(createStep('MICROTASK_QUEUE_PUSH', { name: 'then(callback)', promiseId }, `🔬 .then() callback → Microtask Queue`));
  

  context.microtaskQueue = context.microtaskQueue || [];
  context.microtaskQueue.push({ name: 'then(callback)', id: promiseId });
  
  // Store logs for later execution
  context.microtaskLogs = context.microtaskLogs || {};
  context.microtaskLogs[promiseId] = thenLogs;
  console.log('DEBUG then logs:', promiseId, thenLogs);
}

/**
 * Process event loop - drains ALL microtasks then ONE macrotask
 */
function processEventLoop(context: any) {
  // Process ALL microtasks FIRST (priority!)
  const microtaskEntries = context.microtaskQueue || [];
  
  while (microtaskEntries.length > 0) {
    const entry = microtaskEntries.shift();
    const microtaskName = entry.name;
    const microtaskId = entry.id;
    
    context.steps.push(createStep('EVENT_LOOP_TICK', { name: 'Event Loop' }, `🔄 Event Loop: Checking Microtask Queue (priority)`));
    context.steps.push(createStep('MICROTASK_QUEUE_POP', { name: microtaskName }, `🔬 Dequeue microtask: ${microtaskName}`));
    context.steps.push(createStep('CALL_STACK_PUSH', { name: microtaskName }, `⬆️ Push microtask to Call Stack`));
    
    // Execute the actual console.logs inside the microtask
    const logs = context.microtaskLogs[microtaskId] || [];
    logs.forEach((logValue: string) => {
      context.steps.push(createStep('CONSOLE_LOG', { value: logValue }, `🖨️ Console: ${logValue}`));
    });
    
    context.steps.push(createStep('CALL_STACK_POP', { name: microtaskName }, `⬇️ Pop microtask from Call Stack`));
  }
  
  // Then process ONE macrotask from Callback Queue
  const callbackEntries = context.callbackQueue || [];
  
  if (callbackEntries.length > 0) {
    const entry = callbackEntries.shift();
    const callbackName = entry.name;
    const callbackId = entry.id;
    
    context.steps.push(createStep('EVENT_LOOP_TICK', { name: 'Event Loop' }, `🔄 Event Loop: Checking Callback Queue`));
    context.steps.push(createStep('CALLBACK_QUEUE_POP', { name: callbackName, queue: 'callback' }, `📥 Dequeue from Callback Queue: ${callbackName}`));
    context.steps.push(createStep('CALL_STACK_PUSH', { name: callbackName }, `⬆️ Push callback to Call Stack`));
    
    // Execute the actual console.logs inside the callback
    const logs = context.callbackLogs[callbackId] || [];
    logs.forEach((logValue: string) => {
      context.steps.push(createStep('CONSOLE_LOG', { value: logValue }, `🖨️ Console: ${logValue}`));
    });
    
    context.steps.push(createStep('CALL_STACK_POP', { name: callbackName }, `⬇️ Pop callback from Call Stack`));
  }
}

/**
 * Main simulation engine
 */
export function generateSimulation(code: string): SimulationStep[] {
  stepCounter = 0;
  callbackCounter = 0;
  promiseCounter = 0;
  
  const context: any = {
    steps: [],
    callStack: [],
    webApis: [],
    callbackQueue: [],
    microtaskQueue: [],
    callbackLogs: {},
    microtaskLogs: {},
  };

  const parsed = parseJavaScript(code);

  if (!parsed.success) {
    context.steps.push(createStep('EXECUTION_START', { name: 'Error' }, `❌ Parse error: ${parsed.error}`));
    return context.steps;
  }

  context.steps.push(createStep('EXECUTION_START', { name: 'main()' }, '📜 Script execution begins'));

  // Walk the AST
  walkNode(parsed.ast, context);

  // Event loop processing
  if (context.microtaskQueue.length > 0 || context.callbackQueue.length > 0) {
    processEventLoop(context);
  }

  context.steps.push(createStep('EXECUTION_END', { name: 'main()' }, '✅ Script execution complete'));

  return context.steps;
}