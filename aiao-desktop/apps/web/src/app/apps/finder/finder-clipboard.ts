import { Service, signal } from '@angular/core';

import { DiskPath } from '../../disk/disk-path';

export type FinderClipboardMode = 'copy' | 'cut';

export interface FinderClipboardEntry {
  readonly path: DiskPath;
  readonly name: string;
}

export interface FinderClipboardSnapshot {
  readonly mode: FinderClipboardMode;
  readonly entries: readonly FinderClipboardEntry[];
}

@Service({ autoProvided: false })
export class FinderClipboard {
  private readonly state = signal<FinderClipboardSnapshot | null>(null);

  readonly snapshot = this.state.asReadonly();

  set(mode: FinderClipboardMode, entries: readonly FinderClipboardEntry[]): void {
    this.state.set(
      entries.length ? { mode, entries: entries.map(entry => ({ ...entry, path: [...entry.path] })) } : null
    );
  }

  clear(): void {
    this.state.set(null);
  }
}

/** 一次粘贴的结果：成功的落点（按顺序）与失败的条目。 */
export interface PasteOutcome {
  readonly pasted: readonly DiskPath[];
  readonly failed: readonly { readonly entry: FinderClipboardEntry; readonly error: unknown }[];
}

/**
 * 逐条粘贴：按顺序一条一条做，一条失败不拦后面的条目（目标被别处删掉、粘进自己的子文件夹等只影响那一条）。
 * 剪切模式据此只把失败的条目留在剪贴板里，重试时不会卡在已经移走的条目上。
 */
export async function pasteEach(
  entries: readonly FinderClipboardEntry[],
  transfer: (entry: FinderClipboardEntry) => Promise<DiskPath>
): Promise<PasteOutcome> {
  const pasted: DiskPath[] = [];
  const failed: { entry: FinderClipboardEntry; error: unknown }[] = [];
  for (const entry of entries) {
    try {
      pasted.push(await transfer(entry));
    } catch (error) {
      failed.push({ entry, error });
    }
  }
  return { pasted, failed };
}
