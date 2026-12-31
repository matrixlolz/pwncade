import assert from 'node:assert/strict';
import { request } from 'node:http';
import { after, before, test } from 'node:test';
import { names } from '../src/cabinets.js';
import { serve } from '../src/web.js';

let server;
let port;
before(async () => {
  ({ server } = await serve(0));
  port = server.address().port;
});
after(() => server.close());

/** fetch would tidy up addresses such as /../x, so this sends them as they are */
const get = path =>
  new Promise((resolve, reject) => {
    request({ host: '127.0.0.1', port, path, agent: false }, response => {
      let body = '';
      response.on('data', part => (body += part)).on('end', () => resolve({ status: response.statusCode, type: response.headers['content-type'], body }));
    })
      .on('error', reject)
      .end();
  });

test('the website has a page, and a list of all cabinets', async () => {
  assert.match((await get('/')).body, /<main id="main"/);
  const { body, type } = await get('/cabinets.json');
  assert.match(type, /json/);
  assert.deepEqual(JSON.parse(body).map(({ name }) => name).sort(), names());
});

test('every file that the website loads is there', async () => {
  const seen = new Set();
  const visit = async path => {
    if (seen.has(path)) return;
    seen.add(path);
    const { status, body, type } = await get(path);
    assert.equal(status, 200, path);
    assert.match(type, /javascript/);
    for (const [, next] of body.matchAll(/^import .* from '(\..*)';$/gm)) await visit(new URL(next, `http://x${path}`).pathname);
  };
  await visit('/app.js');
  await visit('/worker.js');
  for (const name of names()) for (const file of ['target.js', 'fixed.js', 'proof.js']) await visit(`/cabinets/${name}/${file}`);
  for (const file of ['/style.css', '/icon.svg']) assert.equal((await get(file)).status, 200);
});

test('the website gives away nothing else', async () => {
  for (const path of ['/package.json', '/../package.json', '/%2e%2e/package.json', '/cabinets/../package.json', '/src/cli.js', '/.git/config']) {
    assert.equal((await get(path)).status, 404, path);
  }
  assert.ok((await get('/%')).status >= 400);
});
