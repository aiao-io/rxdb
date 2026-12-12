import { NgOptimizedImage } from '@angular/common';
import { Component, DOCUMENT, computed, inject, output, signal } from '@angular/core';
import { extensionOf } from '../../../disk/disk-kinds';
import { HOME } from '../../../disk/disk-path';
import { useShelfI18n } from '../../../i18n/shelf-catalog';
import { FileSystem, describeDiskError, type FsNode } from '../../../services/file-system';
import { FileDrop } from '../../../shared/file-drop';
import type { TvLocalFile } from './tv-channels';

const LIBRARY = [...HOME, 'Movies', 'TV'];
const FORMATS = new Set(['mp4', 'mov', 'webm']);
const isVideo = (name: string): boolean => FORMATS.has(extensionOf(name));

@Component({
  selector: 'app-tv-library',
  imports: [FileDrop, NgOptimizedImage],
  templateUrl: './tv-library.html',
  styleUrl: './tv-library.scss'
})
export class TvLibrary {
  private readonly fs = inject(FileSystem);
  private readonly document = inject(DOCUMENT);
  private readonly folder = computed(() => this.fs.nodeAt(LIBRARY));
  protected readonly i18n = useShelfI18n();
  protected readonly destination = computed(() => (this.folder()?.kind === 'folder' ? LIBRARY : null));
  protected readonly files = computed(() =>
    (this.folder()?.children ?? []).filter(file => file.kind === 'file' && !file.hidden && isVideo(file.name))
  );
  protected readonly loading = signal(true);
  protected readonly failure = signal<string | null>(null);
  readonly videoOpened = output<{ file: TvLocalFile; trigger: HTMLButtonElement }>();

  constructor() {
    void this.initialize();
  }

  protected readonly validate = (files: readonly File[]): string | undefined =>
    files.some(file => !isVideo(file.name)) ? this.i18n.t('tv.importFormat') : undefined;

  protected open(event: MouseEvent, file: FsNode, trigger: HTMLButtonElement): void {
    if (event.detail === 1 || !file.path) return;
    this.fs.noteOpened(file.path);
    this.videoOpened.emit({ file: { name: file.name, path: file.path }, trigger });
  }

  private async initialize(): Promise<void> {
    try {
      await this.fs.whenReady();
      if (this.destination()) return;
      const sample = await fetch(new URL('media/tv/tv-sample.mp4', this.document.baseURI));
      if (!sample.ok) throw new Error(this.i18n.t('tv.fileFailed'));
      await this.fs.initializeFolder(LIBRARY, {
        name: 'TV Sample.mp4',
        data: new Uint8Array(await sample.arrayBuffer())
      });
    } catch (error) {
      this.failure.set(describeDiskError(error));
    } finally {
      this.loading.set(false);
    }
  }
}
