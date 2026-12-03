/**
 * Flyers propios de cada torneo (los de Canva), en src/assets/flyers/<slug>.<ext>.
 * start.gg no los tiene: todos los torneos usan el logo de MPX como imagen.
 * Para agregar uno nuevo basta con soltar el archivo con el nombre del slug.
 */
const files = import.meta.glob<string>('../assets/flyers/*.{png,jpg,jpeg,webp}', {
  eager: true,
  import: 'default',
});

const bySlug = new Map(
  Object.entries(files).map(([path, url]) => [path.replace(/^.*\//, '').replace(/\.[^.]+$/, ''), url]),
);

export function localFlyer(slug: string): string | undefined {
  return bySlug.get(slug);
}
