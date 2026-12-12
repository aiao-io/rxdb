import { DESKTOP, DiskPath, HOME, HOME_FOLDERS, parentOf, toVmPath } from './disk-path';
import { DiskStore } from './disk-store';
import { PdfDocument, textPdf } from './formats/pdf';
import { MEDIA_SAMPLES } from './media-samples';
import { DESKTOP_WEB_INDEX, INTERFACE_GUIDELINES, ON_RESTRAINT_MD, PRASENX_TXT } from './seed-text';
import { nameSeed, shotKind } from './thumbnails';

/** 要生成的一张图：程序化插画的构图、输出尺寸与格式；截图会叠上菜单栏和一个窗口。 */
export interface SeedImage {
  readonly scene: number;
  readonly variant: number;
  readonly width: number;
  readonly height: number;
  readonly format: 'png' | 'jpeg';
  readonly screenshot: boolean;
}

export type SeedContent =
  | { readonly type: 'text'; readonly text: string }
  | { readonly type: 'image'; readonly image: SeedImage }
  | { readonly type: 'pdf'; readonly document: PdfDocument }
  | { readonly type: 'media'; readonly load: () => Promise<Uint8Array> };

export interface SeedFile {
  readonly path: DiskPath;
  readonly content: SeedContent;
}

/** 内置磁盘：首次打开时原样复制进 OPFS。 */
export interface DiskSeed {
  readonly folders: readonly DiskPath[];
  readonly files: readonly SeedFile[];
}

/** 浏览器里把插画渲染成 PNG / JPEG；单测里换成假的编码器。 */
export type ImageEncoder = (image: SeedImage) => Promise<Uint8Array>;

const text = (path: DiskPath, value: string): SeedFile => ({ path, content: { type: 'text', text: value } });
const pdf = (path: DiskPath, document: PdfDocument): SeedFile => ({ path, content: { type: 'pdf', document } });

function desktopScreenshot(): SeedFile {
  const name = 'Screenshot 2026-07-27 at 4.34.11 PM.png';
  return {
    path: [...DESKTOP, name],
    content: {
      type: 'image',
      image: {
        scene: nameSeed(name),
        variant: shotKind(name),
        width: 720,
        height: 450,
        format: 'png',
        screenshot: true
      }
    }
  };
}

export function buildSeed(): DiskSeed {
  return {
    folders: [
      /* /Applications 里的 .app 包不在内置磁盘里：它们是应用清单的系统投影，由应用目录服务对账写入（D-17）。 */
      ['Applications'],
      ['Library', 'Caches'],
      ['Library', 'Fonts'],
      ['Library', 'Preferences'],
      ['System', 'Library'],
      ['System', 'Volumes'],
      ...HOME_FOLDERS.map(name => [...HOME, name]),
      [...HOME, 'Public', 'Drop Box'],
      ['Users', 'Shared']
    ],
    files: [
      text([...DESKTOP, 'Projects', 'desktop-web', 'index.html'], DESKTOP_WEB_INDEX),
      text([...DESKTOP, 'prasenx.txt'], PRASENX_TXT),
      desktopScreenshot(),
      pdf([...DESKTOP, 'Interface Guidelines.pdf'], INTERFACE_GUIDELINES),
      text([...HOME, 'Documents', 'Writing', 'on-restraint.md'], ON_RESTRAINT_MD),
      ...MEDIA_SAMPLES.map(({ path, load }): SeedFile => ({ path, content: { type: 'media', load } }))
    ]
  };
}

const encoder = new TextEncoder();

async function render(content: SeedContent, encodeImage: ImageEncoder): Promise<Uint8Array> {
  switch (content.type) {
    case 'text':
      return encoder.encode(content.text);
    case 'image':
      return encodeImage(content.image);
    case 'pdf':
      return textPdf(content.document);
    case 'media':
      return content.load();
  }
}

/** 先建好所有父目录，再分批写入初始卷中的独立文件。 */
export async function writeSeed(store: DiskStore, seed: DiskSeed, encodeImage: ImageEncoder): Promise<void> {
  const directories = new Map<string, DiskPath>();
  for (const folder of [...seed.folders, ...seed.files.map(file => parentOf(file.path))]) {
    directories.set(toVmPath(folder), folder);
  }
  await store.mkdirAll([...directories.values()]);
  for (let start = 0; start < seed.files.length; start += 4) {
    const files = seed.files.slice(start, start + 4);
    const writes = await Promise.allSettled(
      files.map(async file => store.write(file.path, await render(file.content, encodeImage)))
    );
    const failure = writes.find(write => write.status === 'rejected');
    if (failure) throw failure.reason;
  }
}
