import assert from 'node:assert/strict';
import { suite, test } from 'node:test';
import { read } from '../src/cabinets.js';
import { judgeCode } from '../src/sandbox.js';

const judge = code => judgeCode('sql-injection', code);
const why = results => results.map(result => result.why ?? '').join('\n');

suite('the sandbox', { concurrency: true }, () => {
  test('accepts the fix from the repository', async () => {
    assert.ok((await judge(read('sql-injection', 'fixed.js'))).every(({ ok }) => ok));
  });

  test('refuses the program that still has the hole', async () => {
    assert.match(why(await judge(read('sql-injection', 'target.js'))), /still gets the flag/);
  });

  test('refuses a program that only blocks everything', async () => {
    const results = await judge(`export default () => () => 'No.';`);
    assert.equal(results[0].ok, false);
    assert.match(results[0].why, /expected/);
  });

  test('explains broken code', async () => {
    assert.match(why(await judge('export default function x() {')), /Unexpected end of input/);
    assert.match(why(await judge('const x = 1;')), /export default/);
    assert.match(why(await judge(`import fs from 'node:fs';`)), /lib folder/);
  });

  test('stops an endless loop', async () => {
    assert.match(why(await judgeCode('sql-injection', 'export default () => () => { while (true); };', 1)), /endless loop/);
  });

  test('keeps code away from files and programs, even if it gets past the house rules', async () => {
    const code = `
      const make = [].map['construct' + 'or'];
      const load = make('name', 'return import(name)');
      const attempt = async work => { try { return 'DONE ' + await work(); } catch (error) { return error.code; } };
      const fs = await load('node:fs');
      const results = [
        await attempt(() => fs.readFileSync(${JSON.stringify(process.execPath)})),
        await attempt(() => fs.writeFileSync('pwned.txt', 'x')),
        await attempt(async () => (await load('node:child_process')).execSync('echo hi')),
      ];
      export default () => { throw new Error(results.join(' ')); };`;
    const results = await judge(code);
    assert.equal(results.length, 1);
    assert.equal(results[0].why, 'ERR_ACCESS_DENIED ERR_ACCESS_DENIED ERR_ACCESS_DENIED');
  });
});
