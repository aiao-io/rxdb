import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { PHOTO_SEED_DATA, ZOOM_STEPS, longDate, photoDate, thumbAt, zoomStep } from './photos-data';

describe('thumbAt', () => {
  const thumb = 'https://example.test/thumb/a/b/File.jpg/500px-File.jpg';

  it('向上取最近的宽度档', () => {
    expect(thumbAt(thumb, 250)).toContain('/250px-');
    expect(thumbAt(thumb, 500)).toContain('/500px-');
    expect(thumbAt(thumb, 300)).toContain('/500px-');
    expect(thumbAt(thumb, 800)).toContain('/1280px-');
    expect(thumbAt(thumb, 4000)).toContain('/1280px-');
  });
});

describe('photoDate / longDate', () => {
  it('日期按本地正午解析，不因时区推前一天', () => {
    const date = photoDate('2026-05-11');
    expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2026, 4, 11]);
    expect(longDate('2026-05-11')).toBe('Monday, 11 May 2026');
  });
});

describe('zoomStep', () => {
  it('在 1 / 2 / 4 三档之间移动，到头不再变', () => {
    expect(ZOOM_STEPS).toEqual([1, 2, 4]);
    expect(zoomStep(1, 1)).toBe(2);
    expect(zoomStep(2, 1)).toBe(4);
    expect(zoomStep(4, 1)).toBe(4);
    expect(zoomStep(4, -1)).toBe(2);
    expect(zoomStep(2, -1)).toBe(1);
    expect(zoomStep(1, -1)).toBe(1);
  });
});

describe('PHOTO_SEED_DATA', () => {
  it('初始照片保留公开来源，并从同源静态资源加载网格缩略图与大图', () => {
    expect(PHOTO_SEED_DATA).toHaveLength(40);
    const files = new Set<string>();
    for (const photo of PHOTO_SEED_DATA) {
      expect(photo.thumb).toMatch(/^https:\/\/(?:upload|thumb)\.wikimedia\.org\/wikipedia\/commons\/thumb\//);
      expect(photo.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      const thumbnail = thumbAt(photo.thumb, 250);
      const detail = thumbAt(photo.thumb, 1280);
      expect(thumbAt(photo.thumb, 500)).toBe(thumbnail);
      expect(thumbnail).toMatch(/^\/assets\/photos\/[a-z0-9-]+-thumb\.webp$/);
      expect(detail).toBe(thumbnail.replace('-thumb.webp', '.webp'));
      files.add(thumbnail).add(detail);
    }
    expect(files.size).toBe(80);
    for (const file of files) {
      const bytes = readFileSync(new URL(`../../../../public${file}`, import.meta.url));
      expect(bytes.toString('ascii', 8, 12)).toBe('WEBP');
    }
  });
});
