import assert from 'node:assert/strict';
import { suite, test } from 'node:test';
import { names } from '../src/cabinets.js';
import { checkCabinet } from '../src/check.js';

for (const name of names()) {
  suite(name, async () => {
    for (const { ok, what, why } of await checkCabinet(name)) {
      test(what, () => assert.ok(ok, `${why}\n\nRun this for all the details: node pwncade.js check ${name}`));
    }
  });
}
