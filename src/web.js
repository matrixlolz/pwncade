// The website: serves it on your own computer, or builds it for GitHub Pages
import { cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { dirname, extname, join } from 'node:path';
import { FILES, ROOT, loadAll, names } from './cabinets.js';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.md': 'text/plain; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
};

/** Every file of the website: address -> place in this project. Nothing else can be fetched. */
const pages = () =>
  new Map([
    ...['index.html', 'app.js', 'worker.js', 'style.css', 'icon.svg'].map(file => [file, `site/${file}`]),
    ...['src/game.js', 'src/judge.js', 'src/rules.js'].map(file => [file, file]),
    ...readdirSync(join(ROOT, 'lib')).map(file => [`lib/${file}`, `lib/${file}`]),
    ...names().flatMap(name => FILES.map(file => [`cabinets/${name}/${file}`, `cabinets/${name}/${file}`])),
  ]);

const listing = async () => JSON.stringify(await loadAll());

export function serve(port) {
  const server = createServer(async (request, response) => {
    try {
      const { pathname } = new URL(request.url, 'http://localhost');
      const address = pathname.slice(1) || 'index.html';
      const file = pages().get(address);
      const body = address === 'cabinets.json' ? await listing() : file && readFileSync(join(ROOT, file));
      if (!body) return response.writeHead(404, { 'content-type': TYPES['.md'] }).end('Not found');
      response.writeHead(200, { 'content-type': TYPES[extname(address)], 'cache-control': 'no-store' }).end(body);
    } catch (error) {
      response.writeHead(500, { 'content-type': TYPES['.md'] }).end(`Something went wrong: ${error.message}`);
    }
  });
  return new Promise((resolve, reject) => {
    server.on('error', reject);
    // Only this computer can reach it
    server.listen(port, '127.0.0.1', () => resolve({ server, address: `http://localhost:${server.address().port}` }));
  });
}

/** Copies the website into a folder and returns the number of files */
export async function build(folder) {
  const all = pages();
  for (const [address, file] of all) {
    mkdirSync(dirname(join(folder, address)), { recursive: true });
    cpSync(join(ROOT, file), join(folder, address));
  }
  writeFileSync(join(folder, 'cabinets.json'), await listing());
  return all.size + 1;
}
