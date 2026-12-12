import { existsSync, globSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

import { describe, expect, it } from 'vitest';

import { desktopIconFilename, desktopIconImage } from './icon';

const web = join(import.meta.dirname, '../../..');
const icons = join(web, 'public/icons/desktop');

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sources(path);
    return /\.(ts|html)$/.test(name) && !name.endsWith('.spec.ts') ? [path] : [];
  });
}

/** 模板里写死的图标名（`appIcon="g-trash"`）；绑定表达式（`[appIcon]="…"`）在运行时才知道名字，不在这里查。 */
function literalIcons(): { name: string; file: string }[] {
  return sources(join(web, 'src')).flatMap(file =>
    [...readFileSync(file, 'utf8').matchAll(/(?<![[\w-])appIcon="([^"{}]+)"/g)].map(match => ({
      name: match[1],
      file: relative(web, file)
    }))
  );
}

describe('桌面图标文件', () => {
  it.each([
    ['app-diskutil', 'webp'],
    ['g-apple', 'svg'],
    ['f-folder', 'svg']
  ])('%s 使用 %s 图标', (name, extension) => {
    const filename = `${name}.${extension}`;
    expect(desktopIconImage(name)).toBe(`url("icons/desktop/${filename}")`);
    expect(existsSync(join(icons, filename))).toBe(true);
  });

  it('网页静态位图使用 WebP，Apple 主屏幕图标使用 PNG', () => {
    const appleTouchIcon = 'public/icons/apple-touch-icon.png';
    const bitmaps = globSync('{public,src}/**/*.{png,jpg,jpeg,gif,avif,webp,ico,apng,bmp,heic,tiff}', { cwd: web })
      .map(name => name.split(sep).join('/'))
      .filter(name => name !== appleTouchIcon);
    expect(bitmaps).toContain('public/icons/desktop/app-diskutil.webp');
    expect(bitmaps.filter(name => !name.endsWith('.webp'))).toEqual([]);
    for (const name of bitmaps) {
      const image = readFileSync(join(web, name));
      expect(image.toString('ascii', 0, 4)).toBe('RIFF');
      expect(image.toString('ascii', 8, 12)).toBe('WEBP');
    }
    expect(readFileSync(join(web, appleTouchIcon)).toString('hex', 0, 8)).toBe('89504e470d0a1a0a');
  });

  it('模板里写死的每个图标名都有同名资源：缺了浏览器只会报 404，界面上是一块空白', () => {
    const found = literalIcons();
    expect(found.length).toBeGreaterThan(100);
    const missing = found.filter(({ name }) => !existsSync(join(icons, desktopIconFilename(name))));
    expect(missing).toEqual([]);
  });
});
