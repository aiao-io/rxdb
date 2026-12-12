import { base64Encode } from '@aiao/utils';
import { DOCUMENT, Service, inject } from '@angular/core';

import { isNativeDesktop } from '../data/desktop-runtime';
import { isPackageName } from '../disk/disk-kinds';
import { type DiskPath } from '../disk/disk-path';
import { type FsNode } from '../disk/disk-tree';
import { FileSystem, describeDiskError } from './file-system';
import { Toast } from './toast';

type ExportableFile = FsNode & { readonly path: DiskPath; readonly kind: 'file' };

/** 文件导出只处理普通文件。 */
export function exportableFile(node: FsNode | null | undefined): node is ExportableFile {
  return node?.kind === 'file' && node.path !== null && !isPackageName(node.name);
}

/** 只在系统窗口外且原拖放仍在进行时读取文件。 */
export function trackFileDrag(
  view: EventTarget,
  waitForExit: () => Promise<boolean>,
  read: () => Promise<Uint8Array>,
  start: (bytes: Uint8Array) => Promise<void>,
  handoff: () => void,
  fail: (error: unknown) => void
): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  const finish = (): void => controller.abort();
  const prepare = async (): Promise<Uint8Array | undefined> => {
    if ((await waitForExit()) && !signal.aborted) return read();
    return undefined;
  };
  view.addEventListener('mouseup', finish, { capture: true, signal });
  view.addEventListener('pointercancel', finish, { capture: true, signal });
  view.addEventListener(
    'keydown',
    event => {
      if ((event as KeyboardEvent).key === 'Escape') finish();
    },
    { capture: true, signal }
  );
  void prepare()
    .then(
      bytes => {
        if (!bytes || signal.aborted) return;
        finish();
        handoff();
        return start(bytes);
      },
      error => {
        if (!signal.aborted) fail(error);
      }
    )
    .catch(fail)
    .finally(finish);
  return finish;
}

@Service({ autoProvided: false })
export class FileExport {
  private readonly fs = inject(FileSystem);
  private readonly document = inject(DOCUMENT);
  private readonly toast = inject(Toast);

  /** 使用浏览器下载文件的原始字节。 */
  async download(node: FsNode | null | undefined): Promise<void> {
    if (!exportableFile(node)) return;
    try {
      const bytes = await this.fs.read(node.path);
      const url = URL.createObjectURL(new Blob([bytes.slice()], { type: 'application/octet-stream' }));
      const link = this.document.createElement('a');
      link.href = url;
      link.download = node.name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 0);
    } catch (error) {
      this.showError(error);
    }
  }

  /** 安装版接管普通文件的鼠标拖出。 */
  track(node: FsNode | null | undefined, handoff: () => void): (() => void) | undefined {
    const view = this.document.defaultView;
    if (!exportableFile(node) || !view || !isNativeDesktop(view.location.href)) return;
    const core = import('@tauri-apps/api/core');
    return trackFileDrag(
      view,
      async () => (await core).invoke<boolean>('desktop_wait_for_file_drag'),
      () => this.fs.read(node.path),
      async bytes => (await core).invoke<void>('desktop_drag_file', { name: node.name, data: base64Encode(bytes) }),
      handoff,
      this.showError
    );
  }

  private readonly showError = (error: unknown): void => this.toast.show(describeDiskError(error));
}
