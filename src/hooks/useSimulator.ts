import { useEffect, useRef, useCallback } from 'react';
import { useSimulatorStore } from '../state/store';
import type { SimulationStep } from '../simulator/types';

/**
 * Custom hook that manages the simulation playback
 * Processes steps one at a time based on speed setting
 */
export function useSimulator() {
  const {
    status,
    speed,
    currentStep,
    simulationSteps,
    callStack,
    webApis,
    callbackQueue,
    microtaskQueue,
    setStatus,
    setCurrentStep,
    addConsoleOutput,
    // Visualizer setters
    setCallStack,
    addWebApi,
    removeWebApi,
    addToCallbackQueue,
    removeFromCallbackQueue,
    addToMicrotaskQueue,
    removeFromMicrotaskQueue,
  } = useSimulatorStore();

  const intervalRef = useRef<number | null>(null);

  // Process a single step
  const processStep = useCallback((step: SimulationStep) => {
    switch (step.type) {
      case 'EXECUTION_START':
        setCallStack([...callStack, 'main()']);
        break;

      case 'CALL_STACK_PUSH':
        if (step.payload.name) {
          setCallStack([...useSimulatorStore.getState().callStack, step.payload.name]);
        }
        break;

      case 'CALL_STACK_POP':
        setCallStack(useSimulatorStore.getState().callStack.slice(0, -1));
        break;

      case 'CONSOLE_LOG':
        if (step.payload.value) {
          addConsoleOutput({ type: 'log', message: step.payload.value });
        }
        break;

      case 'WEB_API_REGISTER':
        if (step.payload.name) {
          addWebApi({
            name: step.payload.name,
            id: step.payload.callbackId || Date.now().toString(),
            remaining: step.payload.delay || 0,
          });
        }
        break;

      case 'WEB_API_COMPLETE':
        if (step.payload.callbackId) {
          removeWebApi(step.payload.callbackId);
        }
        break;

      case 'CALLBACK_QUEUE_PUSH':
        if (step.payload.name) {
          addToCallbackQueue(step.payload.name);
        }
        break;

      case 'QUEUE_DEQUEUE':
        removeFromCallbackQueue();
        break;

      case 'MICROTASK_QUEUE_PUSH':
        if (step.payload.name) {
          addToMicrotaskQueue(step.payload.name);
        }
        break;

      case 'MICROTASK_DEQUEUE':
        removeFromMicrotaskQueue();
        break;

      case 'EXECUTION_END':
        setStatus('completed');
        break;
    }
  }, []);

  // Main playback loop
  useEffect(() => {
    if (status === 'running' && simulationSteps.length > 0) {
      const baseInterval = 1000; // 1 second base
      const adjustedInterval = baseInterval / speed;

      intervalRef.current = window.setInterval(() => {
        const state = useSimulatorStore.getState();
        
        if (state.currentStep < state.simulationSteps.length) {
          const step = state.simulationSteps[state.currentStep];
          processStep(step);
          setCurrentStep(state.currentStep + 1);
        } else {
          // All steps processed
          if (intervalRef.current) {
            clearInterval(intervalRef.current);
          }
          setStatus('completed');
        }
      }, adjustedInterval);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [status, speed, simulationSteps.length]);

  // Play control
  const play = useCallback(() => {
    if (simulationSteps.length === 0) return;
    setStatus('running');
  }, [simulationSteps]);

  const pause = useCallback(() => {
    setStatus('paused');
  }, []);

  const reset = useCallback(() => {
    setStatus('idle');
    setCurrentStep(0);
    useSimulatorStore.getState().clearSimulation();
  }, []);

  const stepForward = useCallback(() => {
    const state = useSimulatorStore.getState();
    if (state.currentStep < state.simulationSteps.length) {
      const step = state.simulationSteps[state.currentStep];
      processStep(step);
      setCurrentStep(state.currentStep + 1);
    }
  }, []);

  return { play, pause, reset, stepForward };
}