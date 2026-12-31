import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { after, test } from 'node:test';
import { look } from '../src/look.js';

const folder = mkdtempSync(join(tmpdir(), 'pwncade-look-'));
after(() => rmSync(folder, { recursive: true }));
const put = (file, text) => {
  mkdirSync(dirname(join(folder, file)), { recursive: true });
  writeFileSync(join(folder, file), text);
};

const HOLE = "db.query(`SELECT * FROM users WHERE name = '${name}'`);";
put('src/app.js', `// The app\n\n${HOLE}\n`);
put('src/app.ts', HOLE);
put('src/app.py', 'cur.execute(f"SELECT * FROM users WHERE id = {user}")\n');
put('README.md', HOLE);
put('node_modules/x/index.js', HOLE);
put('.git/x.js', HOLE);
put('test/app.js', HOLE);
put('src/app.test.js', HOLE);
put('public/app.min.js', HOLE);
put('public/squeezed.js', `${'a=1;'.repeat(100)}\n${HOLE}`);

test('look finds signs with their place, and leaves out packages, tests and squeezed code', async () => {
  const { files, leads } = await look(folder);
  assert.equal(files, 3);
  assert.deepEqual(
    leads.map(({ cabinet, file, line }) => [cabinet, file.replaceAll('\\', '/'), line]),
    [
      ['sql-injection', 'src/app.js', 3],
      ['sql-injection', 'src/app.py', 1],
      ['sql-injection', 'src/app.ts', 1],
    ],
  );
  assert.equal(leads[0].code, HOLE);
  assert.match(leads[0].ask, /\?/);
});

test('look can include tests', async () => {
  assert.equal((await look(folder, { tests: true })).files, 5);
});

test('look reads a single file, even a test', async () => {
  assert.equal((await look(join(folder, 'test/app.js'))).leads.length, 1);
});

test('look does not follow links out of the folder', async t => {
  const inside = join(folder, 'links');
  mkdirSync(inside);
  try {
    symlinkSync(join(folder, 'src'), join(inside, 'src'));
  } catch {
    return t.skip('This computer does not allow links');
  }
  assert.equal((await look(inside)).files, 0);
});

test('look shows tests when it is asked for a folder of tests', async () => {
  assert.equal((await look(join(folder, 'test'))).files, 1);
});

test('look says when there is nothing at that place', async () => {
  await assert.rejects(look(join(folder, 'nope')), /There is no file or folder/);
});
