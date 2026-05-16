import * as acorn from 'acorn';

export interface ParsedCode {
  ast: acorn.Node;
  error: string | null;
  success: boolean;
}

/**
 * Parses JavaScript code into an AST using Acorn
 * Handles both modern JS and common async patterns
 */
export function parseJavaScript(code: string): ParsedCode {
  try {
    const ast = acorn.parse(code, {
      ecmaVersion: 2022,
      sourceType: 'script',
      locations: true,
      allowAwaitOutsideFunction: true,
      allowReturnOutsideFunction: true,
    });
    
    return {
      ast,
      error: null,
      success: true,
    };
  } catch (error: any) {
    return {
      ast: null as any,
      error: error.message || 'Unknown parsing error',
      success: false,
    };
  }
}

/**
 * Extract line number from AST node for highlighting
 */
export function getNodeLine(node: any): number {
  return node?.loc?.start?.line || 0;
}