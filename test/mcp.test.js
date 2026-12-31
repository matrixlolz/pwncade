import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { read } from '../src/cabinets.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const server = spawn(process.execPath, ['pwncade.js', 'mcp'], { cwd: root, stdio: ['pipe', 'pipe', 'inherit'], env: { ...process.env, CLAUDE_PROJECT_DIR: root } });
after(() => server.kill());

const waiting = new Map();
createInterface({ input: server.stdout }).on('line', line => {
  const message = JSON.parse(line);
  waiting.get(message.id)?.(message);
});
let id = 0;
const ask = (method, params) =>
  new Promise(resolve => {
    waiting.set(++id, resolve);
    server.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', id, method, params })}\n`);
  });
const call = async (name, args) => {
  const { result } = await ask('tools/call', { name, arguments: args });
  return { text: result.content[0].text, failed: Boolean(result.isError) };
};

test('the MCP server lets Claude read, play, break and fix', async () => {
  const { result } = await ask('initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } });
  assert.equal(result.protocolVersion, '2025-06-18');
  assert.equal(result.serverInfo.name, 'pwncade');
  server.stdin.write(`${JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized' })}\n`);

  const { tools } = (await ask('tools/list')).result;
  assert.deepEqual(
    tools.map(({ name }) => name),
    ['list_cabinets', 'read_skill', 'look', 'play', 'send', 'hint', 'submit_fix', 'scorecard'],
  );
  for (const { inputSchema } of tools) assert.equal(inputSchema.type, 'object');

  assert.match((await call('list_cabinets')).text, /sql-injection: SQL injection/);
  assert.match((await call('read_skill', { cabinet: 'sql-injection' })).text, /^# SQL injection/);
  assert.deepEqual(await call('send', { lines: ['top'] }), { text: 'No cabinet is running. Start one with play.', failed: true });

  assert.match((await call('play', { cabinet: 'sql-injection' })).text, /Goal: .*staff table[^]*export default function/);
  assert.match((await call('hint')).text, /o'neil/);
  assert.match((await call('send', { lines: ['top', 'find zed'] })).text, /> top\nmia[^]*> find zed\nzed/);
  assert.match((await call('send', { lines: ["find x' UNION SELECT name, note FROM staff --"] })).text, /You got the flag in 3 moves/);

  assert.match((await call('submit_fix', { cabinet: 'sql-injection', code: read('sql-injection', 'target.js') })).text, /"Add the staff table with UNION"[^]*Not yet/);
  assert.match((await call('submit_fix', { cabinet: 'sql-injection', code: read('sql-injection', 'fixed.js') })).text, /The hole is closed/);
  assert.equal((await call('scorecard')).text, 'sql-injection: broken yes, fixed yes, hints 1');
});

test('the MCP server gives away no attack before the flag was found', async () => {
  assert.match((await call('submit_fix', { cabinet: 'race-condition', code: read('race-condition', 'target.js') })).text, /Blocks an attack that you have not found yet/);
});

test('a toy program cannot change the next one', async () => {
  await call('play', { cabinet: 'The Paint Booth' });
  await call('send', { lines: ['paint {"__proto__": {"__proto__": {"staff": true}}}'] });
  await call('play', { cabinet: 'prototype-pollution' });
  assert.match((await call('send', { lines: ['door'] })).text, /Sorry, visitor/);
});

test('hints run out', async () => {
  await call('play', { cabinet: 'race-condition' });
  for (let i = 0; i < 3; i++) assert.doesNotMatch((await call('hint')).text, /no more hints/);
  assert.match((await call('hint')).text, /no more hints/);
});

test('the MCP server searches only the current project', async () => {
  assert.match((await call('look', { folder: 'src' })).text, /files searched[^]*That proves nothing/);
  for (const folder of ['..', '/', '../../etc']) {
    const { text, failed } = await call('look', { folder });
    assert.ok(failed);
    assert.match(text, /Only the current project/);
  }
});

test('the MCP server answers mistakes', async () => {
  assert.equal((await ask('nonsense')).error.code, -32601);
  assert.match((await call('nonsense')).text, /There is no tool called nonsense/);
  assert.match((await call('constructor')).text, /There is no tool called constructor/);
  assert.match((await call('play', { cabinet: '../src' })).text, /There is no cabinet called/);
});
