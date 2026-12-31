// House rules for the code in a cabinet: it may only calculate. No network, no files, no other programs.
//
// This catches mistakes and makes reviews easier. It is not a wall: a clever author can get around it.
// So a person still reads every cabinet before it is merged, and a player's own fix runs in a sandbox (sandbox.js).

const FORBIDDEN = [
  'eval', 'Function', 'globalThis', 'window', 'self', 'document', 'navigator', 'localStorage', 'indexedDB',
  'process', 'require', 'module', 'Deno', 'Bun', 'fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource',
  'Worker', 'SharedArrayBuffer', 'WebAssembly', 'setTimeout', 'setInterval', 'queueMicrotask', 'console',
];

/** Blanks out comments, text and regular expressions, so that only real code is left. Keeps the line breaks. */
export function codeOnly(source) {
  const blank = text => text.replace(/[^\n]/g, ' ');
  let code = '';
  let at = 0;
  const depth = []; // For each open ${ in a template: how many { are open inside it
  const take = pattern => {
    pattern.lastIndex = at;
    const match = pattern.exec(source);
    if (match) at += match[0].length;
    return match?.[0];
  };
  const template = () => {
    // Runs to the closing ` or to the next ${, which starts real code again
    const text = take(/(?:[^`\\$]|\\[^]|\$(?!\{))*(?:`|\$\{|$)/y);
    if (text.endsWith('${')) depth.push(0);
    code += blank(text);
  };
  while (at < source.length) {
    let text = take(/\/\/[^\n]*|\/\*[^]*?(?:\*\/|$)|'(?:[^'\\\n]|\\[^])*'?|"(?:[^"\\\n]|\\[^])*"?/y);
    if (text) {
      code += blank(text);
      continue;
    }
    // A / starts a regular expression when no value stands before it
    if (source[at] === '/' && /(?:^|[(,=:[!&|?{};+\-*%~^<>]|=>|\breturn)\s*$/.test(code.trimEnd().slice(-20))) {
      text = take(/\/(?:[^/\\\n[]|\\.|\[(?:[^\]\\\n]|\\.)*\])+\/[a-z]*/y);
      if (text) {
        code += blank(text);
        continue;
      }
    }
    const char = source[at++];
    code += char;
    if (char === '`') template();
    else if (depth.length && char === '{') depth[depth.length - 1]++;
    else if (depth.length && char === '}' && depth[depth.length - 1]-- === 0) {
      depth.pop();
      template();
    }
  }
  return code;
}

/** Returns a list of broken rules, each as a sentence. An empty list means that the code may run. */
export function brokenRules(source) {
  const problems = [];
  const code = codeOnly(source);
  const lineOf = index => code.slice(0, index).split('\n').length;

  for (const match of code.matchAll(/\bimport\b\s*(\(|\.)?/g)) {
    const statement = source.slice(match.index).match(/^import\s*\{[^}]*\}\s*from\s*(['"])\.\.\/\.\.\/lib\/[\w-]+\.js\1/);
    if (match[1] || !statement) {
      problems.push(`Line ${lineOf(match.index)}: imports can only come from the lib folder, as in import { commands } from '../../lib/commands.js'`);
    }
  }
  for (const match of code.matchAll(/\bexport\b[^;=(]*\bfrom\b/g)) {
    problems.push(`Line ${lineOf(match.index)}: export ... from is not allowed`);
  }
  for (const match of code.matchAll(new RegExp(`(?<![.\\w$])(?:${FORBIDDEN.join('|')})\\b(?!\\s*:)|\\.constructor\\b`, 'g'))) {
    problems.push(`Line ${lineOf(match.index)}: a cabinet may not use ${match[0].replace('.', '')}. If it is your own variable, please give it another name`);
  }
  return problems;
}
