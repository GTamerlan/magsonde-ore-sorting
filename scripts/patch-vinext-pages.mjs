import { readFileSync, writeFileSync } from 'node:fs';

const prerenderFile = new URL('../node_modules/vinext/dist/build/prerender.js', import.meta.url);
const source = readFileSync(prerenderFile, 'utf8');
const original = 'new Request(`http://localhost${urlPath}`';
const basePathOnly = 'new Request(`http://localhost${config.basePath ?? ""}${urlPath}`';
const patched = 'new Request(`http://localhost${config.basePath ?? ""}${urlPath}${config.trailingSlash && urlPath !== "/" ? "/" : ""}`';
const originalOccurrences = source.split(original).length - 1;
const basePathOnlyOccurrences = source.split(basePathOnly).length - 1;

if (source.includes(patched)) {
  process.exit(0);
}

if (originalOccurrences === 2) {
  writeFileSync(prerenderFile, source.replaceAll(original, patched));
  process.exit(0);
}

if (basePathOnlyOccurrences === 2) {
  writeFileSync(prerenderFile, source.replaceAll(basePathOnly, patched));
  process.exit(0);
}

throw new Error(
  `Expected two Vinext prerender URL sites, found ${originalOccurrences} original and ${basePathOnlyOccurrences} partially patched.`,
);
