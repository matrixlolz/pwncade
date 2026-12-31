import assert from 'node:assert/strict';
import { test } from 'node:test';
import { brokenRules, codeOnly } from '../src/rules.js';

for (const code of [
  `import { commands } from '../../lib/commands.js';`,
  `import {\n  fromHex,\n  toHex,\n} from "../../lib/text.js";`,
  `const text = 'fetch and eval are only words here';`,
  '// require("fs") in a comment',
  'const find = /process\\.env[/"]/; const next = 1;',
  'const half = a / b; const c = d / 2;',
  '`Hello ${name}, this is not a fetch(`',
  'const list = { process: 1 }; machine.process();',
  'class Car { constructor(color) { this.color = color; } }',
]) {
  test(`allowed: ${code.slice(0, 60)}`, () => assert.deepEqual(brokenRules(code), []));
}

for (const code of [
  `import fs from 'node:fs';`,
  `import { readFileSync } from 'node:fs';`,
  `import '../../lib/commands.js';`,
  `import { x } from '../../lib/../src/cli.js';`,
  `const fs = await import('node:fs');`,
  `const here = import.meta.url;`,
  `export { x } from 'https://example.com/x.js';`,
  `export * from 'node:fs';`,
  'fetch("https://example.com")',
  '`${fetch("https://example.com")}`',
  '`${`${process.env.HOME}`}`',
  'const x = a / 2; eval("1") / 2;',
  'new Function("return 1")',
  '[].map.constructor("return 1")',
  'setTimeout(() => {}, 1)',
]) {
  test(`not allowed: ${code}`, () => assert.notDeepEqual(brokenRules(code), []));
}

test('codeOnly keeps line numbers', () => {
  const source = '/* one\ntwo */ `three\n${four}` // five\nsix';
  assert.equal(codeOnly(source).split('\n').length, source.split('\n').length);
  assert.match(brokenRules('\n\n  fetch(1)')[0], /^Line 3:/);
});
