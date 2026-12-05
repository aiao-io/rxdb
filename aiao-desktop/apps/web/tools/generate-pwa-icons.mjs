import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join, resolve } from 'node:path';

const store = resolve(import.meta.dirname, '../../../../node_modules/.pnpm');
const sharpDirectory = readdirSync(store).find(name => name.startsWith('sharp@'));
if (!sharpDirectory) throw new Error('pnpm store 中找不到 sharp');
const sharp = createRequire(import.meta.url)(join(store, sharpDirectory, 'node_modules/sharp'));
const icons = resolve(import.meta.dirname, '../public/icons');
const source = readFileSync(join(icons, 'desktop.svg'));
for (const [name, size] of [
  ['icon-192.webp', 192],
  ['icon-512.webp', 512],
  ['icon-maskable-512.webp', 512]
]) {
  await sharp(source).resize(size, size).webp({ lossless: true, effort: 6 }).toFile(join(icons, name));
}
await sharp(source).resize(180, 180).png().toFile(join(icons, 'apple-touch-icon.png'));
