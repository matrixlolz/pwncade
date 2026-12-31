import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loadProof, read } from '../src/cabinets.js';
import { judgeFix } from '../src/judge.js';

/** Changes a program and asks the judge whether the hole is closed */
async function passes(name, from, to) {
  const code = read(name, 'target.js');
  assert.ok(code.includes(from), `target.js of ${name} has: ${from}`);
  const lib = new URL('../lib/', import.meta.url).href;
  const text = code.replace(from, () => to).replaceAll('../../lib/', lib);
  const program = (await import(`data:text/javascript;charset=utf-8,${encodeURIComponent(text)}`)).default;
  return judgeFix(program, await loadProof(name)).every(({ ok }) => ok);
}

// Each of these stops the first attack that comes to mind and leaves the hole open
for (const [name, from, to] of [
  ['negative-amounts', 'if (cost > tokens)', 'if (Number(amount) < 0) return "No."; if (cost > tokens)'],
  ['path-traversal', 'const clean =', 'if (/^(\\.\\.\\.\\.\\/\\/|%2e%2e)/i.test(name)) return "No."; const clean ='],
  ['prompt-injection', "replaceAll('DO', '')", "replace(/do/gi, '')"],
  ['prototype-pollution', 'let settings;', 'if (/__proto__|constructor/.test(json)) return "No."; let settings;'],
  ['race-condition', "if (!coupon) return 'The slot spits it out.';", "if (!coupon) return 'The slot spits it out.'; if (running.length > 8) return 'Too fast.';"],
  ['timing-leak', 'for (let i = 0; i < code.length; i++)', 'for (let i = code.length - 1; i >= 0; i--)'],
  ['length-extension', 'const card = fromHex(hex);', "const card = fromHex(hex); if (fromBytes(card).includes('&points=9999')) return 'This card is fake!';"],
]) {
  test(`${name}: a lazy fix is not enough`, async () => assert.equal(await passes(name, from, to), false));
}

// And these are good fixes that look different from ours
for (const [name, from, to] of [
  ['negative-amounts', 'if (cost > tokens)', 'if (!Number.isSafeInteger(Number(amount)) || Number(amount) <= 0) return "How many?"; if (cost > tokens)'],
  ['race-condition', 'coupon.used = true;\n          tokens += coupon.tokens;', 'if (!coupon.used) tokens += coupon.tokens;\n          coupon.used = true;'],
  ['path-traversal', 'const clean = decodeURIComponent(name.replaceAll(\'../\', \'\'));', 'const clean = decodeURIComponent(name); if (clean.includes("/")) return "Only names, please.";'],
]) {
  test(`${name}: another good fix is accepted`, async () => assert.equal(await passes(name, from, to), true));
}
