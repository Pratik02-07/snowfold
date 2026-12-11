import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { gzipSync } from 'node:zlib';
import { test } from 'node:test';

test('plain JS and React can import the public API during server rendering', async () => {
  const { startSnowfold } = await import('snowfold');
  assert.equal(typeof startSnowfold, 'function');
});

test('Pages serves the exact packed runtime within the 4 kB budget', () => {
  const pkg = JSON.parse(readFileSync('package.json'));
  assert.deepEqual(Object.keys(pkg.dependencies ?? {}), []);
  const archive = `_site/${pkg.name}-${pkg.version}.tgz`;
  const packed = execFileSync('tar', ['-xOf', archive, 'package/snowfold.js']);
  const entries = execFileSync('tar', ['-tf', archive], {encoding: 'utf8'}).trim().split(/\r?\n/);
  assert.ok(entries.every(entry => ['package/LICENSE', 'package/package.json', 'package/snowfold.js', 'package/README.md'].includes(entry)));
  assert.deepEqual(readFileSync('_site/snowfold.js'), packed);
  const size = gzipSync(packed, { level: 9 }).length;
  assert.ok(size < 4000, `Shipped runtime is ${size} bytes gzipped`);
  const page = readFileSync('_site/index.html', 'utf8');
  assert.ok(page.includes(`${(size / 1000).toFixed(2)} kB`));
  assert.ok(page.includes(`./${pkg.name}-${pkg.version}.tgz`));
});
