import { useCallback, useRef } from 'react';
import Editor from '@monaco-editor/react';
import type { OnMount } from '@monaco-editor/react';
import { useSimulatorStore } from '../../state/store';
import { generateSimulation } from '../../simulator/engine';

const EXAMPLE_CODES = {
  basic: `console.log('Start');

setTimeout(() => {
  console.log('Timeout callback');
}, 0);

Promise.resolve().then(() => {
  console.log('Promise resolved');
});

console.log('End');`,
  
  promiseChain: `console.log('Start');

Promise.resolve(1)
  .then(val => {
    console.log('First then:', val);
    return val + 1;
  })
  .then(val => {
    console.log('Second then:', val);
  });

console.log('End');`,
  
  asyncAwait: `async function fetchData() {
  console.log('Async function start');
  await Promise.resolve();
  console.log('After await');
}

console.log('Start');
fetchData();
console.log('End');`,
};

export function EditorPanel() {
  const { code, setCode, clearSimulation, setSimulationSteps, setStatus } = useSimulatorStore();
  const editorRef = useRef<any>(null);

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    
    monaco.languages.typescript.javascriptDefaults.setDiagnosticsOptions({
      noSemanticValidation: false,
      noSyntaxValidation: false,
    });
    
    monaco.languages.typescript.javascriptDefaults.setCompilerOptions({
      target: monaco.languages.typescript.ScriptTarget.ES2020,
      allowNonTsExtensions: true,
      lib: ['es2020'],
    });

    editor.focus();
  };

  const handleEditorChange = useCallback((value: string | undefined) => {
    if (value !== undefined) {
      setCode(value);
    }
  }, [setCode]);

  const handleRun = () => {
    const steps = generateSimulation(code);
    setSimulationSteps(steps);
    setStatus('running');
    console.log('Generated steps:', steps);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="panel-header flex items-center justify-between">
        <span>Code Editor</span>
        <div className="flex gap-2">
          <button
            onClick={clearSimulation}
            className="text-xs px-3 py-1.5 rounded hover:bg-dev-border/50 transition-colors border border-dev-border/30"
          >
            Reset
          </button>
          <button
            onClick={handleRun}
            className="text-xs px-3 py-1.5 rounded bg-dev-accent hover:bg-dev-accent-hover text-white transition-colors flex items-center gap-1.5"
          >
            <span>▶</span>
            Run
          </button>
        </div>
      </div>
      
      {/* Example presets */}
      <div className="flex gap-1 px-4 py-2 bg-dev-bg border-b border-dev-border overflow-x-auto">
        {Object.entries(EXAMPLE_CODES).map(([key]) => (
          <button
            key={key}
            onClick={() => setCode(EXAMPLE_CODES[key as keyof typeof EXAMPLE_CODES])}
            className="text-xs px-3 py-1 rounded bg-dev-panel hover:bg-dev-border/50 transition-colors whitespace-nowrap border border-dev-border/20"
          >
            {key === 'basic' ? 'Basic Example' : 
             key === 'promiseChain' ? 'Promise Chain' : 'Async/Await'}
          </button>
        ))}
      </div>

      {/* Monaco Editor */}
      <div className="flex-1 overflow-hidden">
        <Editor
          height="100%"
          defaultLanguage="javascript"
          value={code}
          onChange={handleEditorChange}
          onMount={handleEditorDidMount}
          theme="vs-dark"
          options={{
            fontSize: 14,
            fontFamily: "'JetBrains Mono', 'Fira Code', 'Cascadia Code', monospace",
            fontLigatures: true,
            minimap: { enabled: false },
            lineNumbers: 'on',
            roundedSelection: false,
            scrollBeyondLastLine: false,
            readOnly: false,
            automaticLayout: true,
            tabSize: 2,
            insertSpaces: true,
            wordWrap: 'on',
            smoothScrolling: true,
            cursorBlinking: 'smooth',
            cursorSmoothCaretAnimation: 'on',
            bracketPairColorization: { enabled: true },
            padding: { top: 16, bottom: 16 },
            renderWhitespace: 'selection',
            suggest: {
              showKeywords: true,
              showSnippets: true,
            },
          }}
          loading={
            <div className="flex items-center justify-center h-full bg-dev-bg">
              <div className="text-sm text-gray-400 animate-pulse">
                Loading editor...
              </div>
            </div>
          }
        />
      </div>
    </div>
  );
}