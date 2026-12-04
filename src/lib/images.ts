import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/img/*.{png,jpg,jpeg}', { eager: true });

/** Image from src/assets/img by file name. Throws at build time if it does not exist. */
export function img(name: string): ImageMetadata {
  const m = files[`/src/assets/img/${name}`];
  if (!m) throw new Error(`Missing image: ${name}`);
  return m.default;
}
