import { create } from 'zustand';
import type { SimulationStep } from '../simulator/types';

export type SimulationStatus = 'idle' | 'running' | 'paused' | 'completed';

interface SimulatorState {
  status: SimulationStatus;
  speed: number;
  currentStep: number;
  code: string;
  consoleOutput: Array<{ type: 'log' | 'error' | 'warn'; message: string; timestamp: number }>;
  
  // Visualizer state
  callStack: string[];
  webApis: Array<{ name: string; id: string; remaining: number }>;
  callbackQueue: string[];
  microtaskQueue: string[];
  
  // Simulation steps
  simulationSteps: SimulationStep[];
  setSimulationSteps: (steps: SimulationStep[]) => void;
  
  // Visualizer actions
  setCallStack: (stack: string[]) => void;
  addWebApi: (api: { name: string; id: string; remaining: number }) => void;
  removeWebApi: (id: string) => void;
  addToCallbackQueue: (item: string) => void;
  removeFromCallbackQueue: () => void;
  addToMicrotaskQueue: (item: string) => void;
  removeFromMicrotaskQueue: () => void;
  
  // Actions
  setStatus: (status: SimulationStatus) => void;
  setSpeed: (speed: number) => void;
  setCode: (code: string) => void;
  setCurrentStep: (step: number) => void;
  addConsoleOutput: (output: { type: 'log' | 'error' | 'warn'; message: string }) => void;
  clearSimulation: () => void;
}

export const useSimulatorStore = create<SimulatorState>((set) => ({
  status: 'idle',
  speed: 1,
  currentStep: 0,
  code: `console.log('Start');

setTimeout(() => {
  console.log('Timeout callback');
}, 0);

Promise.resolve().then(() => {
  console.log('Promise resolved');
});

console.log('End');`,
  consoleOutput: [],
  
  // Visualizer state
  callStack: [],
  webApis: [],
  callbackQueue: [],
  microtaskQueue: [],
  
  // Simulation steps
  simulationSteps: [],
  setSimulationSteps: (steps) => set({ simulationSteps: steps }),
  
  // Visualizer actions
  setCallStack: (stack) => set({ callStack: stack }),
  addWebApi: (api) => set((state) => ({ webApis: [...state.webApis, api] })),
  removeWebApi: (id) => set((state) => ({ webApis: state.webApis.filter(a => a.id !== id) })),
  addToCallbackQueue: (item) => set((state) => ({ callbackQueue: [...state.callbackQueue, item] })),
  removeFromCallbackQueue: () => set((state) => ({ callbackQueue: state.callbackQueue.slice(1) })),
  addToMicrotaskQueue: (item) => set((state) => ({ microtaskQueue: [...state.microtaskQueue, item] })),
  removeFromMicrotaskQueue: () => set((state) => ({ microtaskQueue: state.microtaskQueue.slice(1) })),
  
  // Actions
  setStatus: (status) => set({ status }),
  setSpeed: (speed) => set({ speed }),
  setCode: (code) => set({ code }),
  setCurrentStep: (step) => set({ currentStep: step }),
  addConsoleOutput: (output) => 
    set((state) => ({
      consoleOutput: [...state.consoleOutput, { ...output, timestamp: Date.now() }]
    })),
  clearSimulation: () => 
    set({
      callStack: [],
      webApis: [],
      callbackQueue: [],
      microtaskQueue: [],
      consoleOutput: [],
      currentStep: 0,
      simulationSteps: [],
      status: 'idle',
    }),
}));