// Optimiza los flyers originales de Canva y los deja en src/assets/flyers/<slug>.webp
//
// Uso:  pnpm optimize-flyers "<carpeta con los originales>"
// Ej.:  pnpm optimize-flyers "C:/flyers/Season 1"
//
// El nombre del original se convierte en el slug de start.gg:
//   "4_Dageki-4!.png" → "dageki-4"  (quita el número inicial, "!" y mayúsculas)
// Usa siempre los ORIGINALES: volver a pasar un archivo ya optimizado lo degrada.
import { readdir, mkdir, rm, stat } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import sharp from 'sharp';
// Node 24 ejecuta TypeScript directamente (solo quita los tipos).
import { ALLOWED_SLUGS } from '../shared/seasons.ts';

const MAX_WIDTH = 1000; // la tarjeta lo muestra a ~200 px; el clic abre el flyer completo
const MAX_HEIGHT = 1400; // para flyers verticales (historias)
const QUALITY = 74;
const INPUT_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp']);

const sourceDir = process.argv[2];
if (!sourceDir) {
  console.error('Falta la carpeta de origen. Uso: pnpm optimize-flyers "<carpeta>"');
  process.exit(1);
}
const outDir = resolve(import.meta.dirname, '../src/assets/flyers');
await mkdir(outDir, { recursive: true });

function slugFromFilename(name) {
  return name
    .replace(/\.[^.]+$/, '')
    .replace(/^\d+_/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '');
}

const kb = (bytes) => `${Math.round(bytes / 1024)} KB`;
let before = 0;
let after = 0;

for (const name of (await readdir(sourceDir)).sort()) {
  if (!INPUT_EXT.has(extname(name).toLowerCase())) continue;
  const slug = slugFromFilename(name);
  if (!ALLOWED_SLUGS.has(slug)) {
    console.log(`${name.padEnd(26)}   (omitido: "${slug}" no es un torneo de shared/seasons.ts)`);
    continue;
  }
  const input = join(sourceDir, name);
  const output = join(outDir, `${slug}.webp`);

  // Quita versiones anteriores del mismo flyer con otra extensión (p. ej. dageki-4.png).
  for (const ext of INPUT_EXT) {
    if (ext !== '.webp') await rm(join(outDir, `${slug}${ext}`), { force: true });
  }

  const info = await sharp(input)
    .resize({ width: MAX_WIDTH, height: MAX_HEIGHT, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: QUALITY, effort: 6 })
    .toFile(output);

  const originalSize = (await stat(input)).size;
  before += originalSize;
  after += info.size;
  console.log(`${name.padEnd(26)} → ${slug}.webp  ${info.width}x${info.height}  ${kb(originalSize)} → ${kb(info.size)}`);
}

console.log(`\nTotal: ${kb(before)} → ${kb(after)}`);
