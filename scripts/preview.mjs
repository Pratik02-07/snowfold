import { createServer } from 'node:http';
import { readdir, readFile } from 'node:fs/promises';
import { extname } from 'node:path';

const port = Number(process.env.PORT || 4173);
const prefix = '/snowfold/';
const assets = new Set(await readdir('_site'));
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.tgz': 'application/gzip' };

createServer(async (request, response) => {
  const path = (request.url || '/').split('?')[0];
  if (path === '/' || path === '/snowfold') {
    response.writeHead(302, { Location: prefix }).end();
    return;
  }
  const file = path.slice(prefix.length) || 'index.html';
  if (!path.startsWith(prefix) || !assets.has(file)) {
    response.writeHead(404).end();
    return;
  }
  try {
    const body = await readFile(`_site/${file}`);
    response.writeHead(200, { 'Content-Type': types[extname(file)], 'Cache-Control': 'no-cache' }).end(body);
  } catch {
    response.writeHead(500).end();
  }
}).listen(port, '127.0.0.1', () => console.log(`Snowfold preview: http://127.0.0.1:${port}${prefix}`));
