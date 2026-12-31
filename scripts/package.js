// Gathers the built app into dist/, ready to upload to any static host, and
// writes the service worker that lets it work offline.
import { createHash } from 'node:crypto';
import { cpSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join, relative } from 'node:path';
import { buildSync } from 'esbuild';

const OUT = 'dist';

rmSync(OUT, { recursive: true, force: true });
for (const path of ['index.html', 'manifest.webmanifest', 'assets']) {
  cpSync(path, join(OUT, path), {
    recursive: true,
    filter: (source) => !source.endsWith('.map'),
  });
}

const files = readdirSync(OUT, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && !entry.name.endsWith('.txt'))
  .map((entry) => relative(OUT, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
  .sort();

// Any changed file gives a new version, which is what triggers an update.
const hash = createHash('sha256');
for (const file of [...files.map((name) => join(OUT, name)), 'src/js/service-worker.js']) {
  hash.update(file).update(readFileSync(file));
}
const version = hash.digest('hex').slice(0, 12);

buildSync({
  entryPoints: ['src/js/service-worker.js'],
  outfile: join(OUT, 'service-worker.js'),
  bundle: true,
  minify: true,
  target: 'es2018',
  define: { FILES: JSON.stringify(files), VERSION: JSON.stringify(version) },
});

console.log(`dist/ is ready: version ${version}, ${files.length} files saved for offline use`);
