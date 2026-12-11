import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile, copyFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';

// Build the preview from the archive a developer actually installs.
const output = '_site';
await mkdir(output, { recursive: true });
const info = execFileSync(process.execPath, [
  process.env.npm_execpath, 'pack', '--offline', '--ignore-scripts', '--json',
  '--pack-destination', output
], { encoding: 'utf8' });
const [{ filename, version }] = JSON.parse(info);
const runtime = execFileSync('tar', ['-xOf', `${output}/${filename}`, 'package/snowfold.js']);
const bytes = gzipSync(runtime, { level: 9 }).length;
if (bytes >= 4000) throw new Error(`Runtime exceeds budget: ${bytes} bytes gzipped`);

const template = await readFile('site/index.html', 'utf8');
const html = template.replaceAll('{{size}}', `${(bytes / 1000).toFixed(2)} kB`)
  .replaceAll('{{tarball}}', filename).replaceAll('{{version}}', version);
await Promise.all([
  writeFile(`${output}/index.html`, html),
  writeFile(`${output}/snowfold.js`, runtime),
  ...['style.css', 'demo.js', 'specimen.js'].map(file => copyFile(`site/${file}`, `${output}/${file}`))
]);
console.log(`Built ${output}/ with ${filename}. Browser module: ${bytes} bytes gzipped.`);
