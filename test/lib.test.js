import assert from 'node:assert/strict';
import { createHash, createHmac, randomBytes } from 'node:crypto';
import { test } from 'node:test';
import { commands } from '../lib/commands.js';
import { query } from '../lib/mini-sql.js';
import { hmacSha256, padding, sha256, sha256Bytes } from '../lib/sha256.js';
import { fromBase64, fromHex, toBase64, toHex } from '../lib/text.js';

test('sha256 and hmacSha256 agree with Node.js for every length around a block', () => {
  for (let length = 0; length < 140; length++) {
    const [data, key] = [randomBytes(length), randomBytes(length)];
    assert.equal(sha256(data), createHash('sha256').update(data).digest('hex'));
    assert.equal(hmacSha256(key, data), createHmac('sha256', key).update(data).digest('hex'));
  }
});

test('sha256Bytes can go on from an earlier hash', () => {
  const first = randomBytes(30);
  const filler = padding(30);
  const view = new DataView(sha256Bytes(first).buffer);
  const state = Array.from({ length: 8 }, (_, i) => view.getInt32(i * 4));
  const continued = sha256Bytes('more', { state, length: 30 + filler.length });
  assert.equal(toHex(continued), sha256([...first, ...filler, ...Buffer.from('more')]));
});

test('text survives base64 and hex', () => {
  assert.equal(fromBase64(toBase64('héllo ✓')), 'héllo ✓');
  assert.equal(fromBase64('***'), '');
  assert.deepEqual([...fromHex(toHex([0, 15, 255]))], [0, 15, 255]);
  assert.equal(fromHex('xyz').length, 0);
});

const db = {
  scores: [
    { name: 'mia', score: 120 },
    { name: "o'neil", score: 90 },
    { name: 'zed', score: 300 },
  ],
  staff: [{ name: 'owner', note: 'hello' }],
};

for (const [sql, values, expected] of [
  ['SELECT name FROM scores WHERE score > 100', [], [{ name: 'mia' }, { name: 'zed' }]],
  ['SELECT * FROM scores WHERE name = ?', ["o'neil"], [{ name: "o'neil", score: 90 }]],
  ["SELECT score FROM scores WHERE name = 'o''neil'", [], [{ score: 90 }]],
  ['SELECT name FROM scores ORDER BY score DESC LIMIT 1', [], [{ name: 'zed' }]],
  ["SELECT name FROM scores WHERE name LIKE 'M%' OR NOT (score < 200)", [], [{ name: 'mia' }, { name: 'zed' }]],
  ["SELECT name FROM scores WHERE name = 'mia' AND score = 1 OR name = 'zed'", [], [{ name: 'zed' }]],
  ["SELECT name, score FROM scores WHERE name = 'x' UNION SELECT name, note FROM staff -- '", [], [{ name: 'owner', score: 'hello' }]],
]) {
  test(`mini-sql: ${sql}`, () => assert.deepEqual(query(db, sql, values), expected));
}

for (const [sql, message] of [
  ["SELECT name FROM scores WHERE name = 'a", /SQL error near: 'a/],
  ['SELECT name FROM nope', /no such table: nope/],
  ['SELECT nope FROM scores', /no such column: nope/],
  ['SELECT name FROM scores UNION SELECT name, note FROM staff', /same number of columns/],
  ['DELETE FROM scores', /expected SELECT but found delete/],
]) {
  test(`mini-sql refuses: ${sql}`, () => assert.throws(() => query(db, sql), message));
}

test('commands reads arguments and explains itself', () => {
  const answer = commands({
    'greet <name> [words]': { help: 'say hello', run: (name, words) => `${name}|${words}` },
    'leave': { help: 'go home', run: () => 'Bye' },
  });
  assert.equal(answer('greet Mia  nice to   see you'), 'Mia|nice to   see you');
  assert.equal(answer('greet Mia'), 'Mia|');
  assert.equal(answer('greet'), 'Type it like this: greet <name> [words]');
  assert.equal(answer('leave'), 'Bye');
  assert.match(answer('help'), /greet <name> \[words\] +say hello\nleave +go home/);
  assert.match(answer('dance'), /There is no "dance" here/);
  assert.match(answer('constructor'), /There is no/);
});
