// The inside of the sandbox. See sandbox.js.
import { judgeFix } from './judge.js';

const { stdin, stdout, argv } = process;
let code = '';
for await (const part of stdin.setEncoding('utf8')) code += part;

const proof = await import(argv[2]);
const print = stdout.write.bind(stdout);

// The code under test does not need any of these
for (const name of ['process', 'console', 'fetch', 'WebSocket', 'EventSource', 'Worker', 'navigator']) delete globalThis[name];

let results;
try {
  const { default: fixed } = await import(`data:text/javascript;charset=utf-8,${encodeURIComponent(code)}`);
  results = judgeFix(fixed, proof);
} catch (error) {
  results = [{ ok: false, what: 'The code runs', why: String(error?.message ?? error) }];
}
print(JSON.stringify(results));
