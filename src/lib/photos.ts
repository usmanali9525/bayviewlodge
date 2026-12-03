import type { ImageMetadata } from 'astro';

// Every photo in src/assets/photos is picked up automatically. A page that asks
// for a missing key gets `undefined`, and <Photo> draws a placeholder, so the
// site still builds before `npm run fetch-images` has been run.
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/photos/*.{jpg,jpeg,png,webp}', {
  eager: true,
});

const byKey = new Map<string, ImageMetadata>();
for (const [path, mod] of Object.entries(files)) {
  const key = path.split('/').pop()!.replace(/\.[^.]+$/, '');
  byKey.set(key, mod.default);
}

export const photo = (key: string | undefined): ImageMetadata | undefined =>
  key ? byKey.get(key) : undefined;

export const hasPhotos = byKey.size > 0;
