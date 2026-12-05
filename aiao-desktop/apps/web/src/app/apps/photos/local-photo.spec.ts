import { afterEach, describe, expect, it, vi } from 'vitest';

import { MAX_IMAGE_BYTES } from '../../shared/image-url';
import { localPhotoId, localPhotoReference, readLocalPhoto } from './local-photo';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('local photo files', () => {
  it('区分原件引用和旧图库中的网络地址', () => {
    expect(localPhotoId(localPhotoReference('original'))).toBe('original');
    expect(localPhotoId('https://upload.wikimedia.org/photo.jpg')).toBeNull();
  });

  it('实际解码有效图片，保留原始文件', async () => {
    const file = new File(['photo'], 'travel.png', { type: 'image/png' });
    const close = vi.fn();
    const decode = vi.fn().mockResolvedValue({ close });
    vi.stubGlobal('createImageBitmap', decode);

    expect(await readLocalPhoto(file)).toBe(file);
    expect(decode).toHaveBeenCalledWith(file);
    expect(close).toHaveBeenCalledOnce();
  });

  it('按副档名补全缺失的 MIME，保留文件名和字节', async () => {
    const file = new File(['photo'], 'IMG_001.JPG');
    vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue({ close: vi.fn() }));

    const original = await readLocalPhoto(file);
    expect(original).toBeInstanceOf(File);
    if (!(original instanceof File)) return;
    expect(original.name).toBe(file.name);
    expect(original.type).toBe('image/jpeg');
    expect(await original.text()).toBe('photo');
  });

  it('跳过空文件和不支持的文件', async () => {
    expect(await readLocalPhoto(new File([], 'empty.png'))).toBe('format');
    expect(await readLocalPhoto(new File(['<svg/>'], 'image.svg', { type: 'image/svg+xml' }))).toBe('format');
  });

  it('拒绝伪装成图片的损坏文件', async () => {
    vi.stubGlobal('createImageBitmap', vi.fn().mockRejectedValue(new Error('decode failed')));
    expect(await readLocalPhoto(new File(['text'], 'broken.png', { type: 'image/png' }))).toBe('format');
  });

  it('在解码前拒绝超过预览上限的图片', async () => {
    const file = new File(['oversized'], 'big.png', { type: 'image/png' });
    Object.defineProperty(file, 'size', { value: MAX_IMAGE_BYTES + 1 });
    const decode = vi.fn();
    vi.stubGlobal('createImageBitmap', decode);

    expect(await readLocalPhoto(file)).toBe('size');
    expect(decode).not.toHaveBeenCalled();
  });
});
