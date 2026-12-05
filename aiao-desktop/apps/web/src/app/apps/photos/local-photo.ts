import { extensionOf } from '../../disk/disk-kinds';
import { MAX_IMAGE_BYTES } from '../../shared/image-url';

const LOCAL_PREFIX = 'local:';
const TYPES: Readonly<Record<string, string>> = {
  avif: 'image/avif',
  bmp: 'image/bmp',
  gif: 'image/gif',
  heic: 'image/heic',
  heif: 'image/heif',
  jpeg: 'image/jpeg',
  jpg: 'image/jpeg',
  png: 'image/png',
  tif: 'image/tiff',
  tiff: 'image/tiff',
  webp: 'image/webp'
};
const IMAGE_TYPES = [...new Set(Object.values(TYPES))];
export const PHOTO_FILE_TYPES = [...Object.keys(TYPES).map(extension => `.${extension}`), ...IMAGE_TYPES].join(',');

export const localPhotoReference = (id: string): string => `${LOCAL_PREFIX}${id}`;

/** 旧照片继续使用网上地址，本机照片引用存储插件的文件 ID。 */
export function localPhotoId(reference: string): string | null {
  return reference.startsWith(LOCAL_PREFIX) ? reference.slice(LOCAL_PREFIX.length) : null;
}

/** 只有当前浏览器实际能解码的位图才会入库。 */
export async function readLocalPhoto(file: File): Promise<File | 'size' | 'format'> {
  if (file.size > MAX_IMAGE_BYTES) return 'size';
  const type = IMAGE_TYPES.includes(file.type) ? file.type : TYPES[extensionOf(file.name)];
  if (!type || file.size === 0) return 'format';
  const original = file.type === type ? file : new File([file], file.name, { type });
  try {
    const decoded = await createImageBitmap(original);
    decoded.close();
    return original;
  } catch {
    return 'format';
  }
}
