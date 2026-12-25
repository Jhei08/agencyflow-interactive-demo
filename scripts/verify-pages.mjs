import assert from 'node:assert/strict';
import { readdirSync, readFileSync, lstatSync } from 'node:fs';
import { gzipSync } from 'node:zlib';

const base = '/agencyflow-interactive-demo/';
const files = readdirSync('dist', { recursive: true }).map((name) => name.replaceAll('\\', '/'));
const html = readFileSync('dist/index.html', 'utf8');
const js = html.match(/src="\/agencyflow-interactive-demo\/(assets\/index-[\w-]+\.js)"/)?.[1];
const css = html.match(/href="\/agencyflow-interactive-demo\/(assets\/index-[\w-]+\.css)"/)?.[1];
assert(js && css, 'Expected the project prefix on both entry assets');
const styles = readFileSync('dist/' + css, 'utf8');
const fonts = ['InterVariable', 'ManropeVariable', 'JetBrainsMono-Regular'].map(
  (name) => 'fonts/' + name + '.woff2',
);
const notices = [
  'THIRD-PARTY-NOTICES.txt',
  'fonts/Inter-LICENSE.txt',
  'fonts/Manrope-OFL.txt',
  'fonts/JetBrainsMono-OFL.txt',
];
const expected = ['index.html', js, css, ...fonts, ...notices];
assert.deepEqual(
  files.sort(),
  ['assets', 'fonts', ...expected].sort(),
  'Unexpected distribution contents',
);
for (const path of ['assets', 'fonts']) assert(lstatSync('dist/' + path).isDirectory());
for (const path of expected) {
  const stat = lstatSync('dist/' + path);
  assert(stat.isFile() && stat.nlink === 1 && stat.size > 0, path);
}
for (const path of [...fonts, ...notices]) {
  assert(readFileSync('dist/' + path).equals(readFileSync('public/' + path)), path);
}
for (const path of fonts) assert(styles.includes(base + path), path);
const size = gzipSync(readFileSync('dist/' + js)).length;
assert(size < 200 * 1024, 'JavaScript exceeds the release budget');
globalThis.console.log('Pages artifact verified. JavaScript gzip bytes:', size);
