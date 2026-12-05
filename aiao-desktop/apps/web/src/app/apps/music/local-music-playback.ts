import { computed, signal } from '@angular/core';

import { mimeTypeOf } from '../../disk/disk-kinds';
import type { DiskPath } from '../../disk/disk-path';
import type { FsNode } from '../../services/file-system';
import { clamp } from '../../shared/format';

type Phase = 'loading' | 'starting' | 'playing' | 'paused' | 'failed';

interface AudioSource {
  readonly media: HTMLAudioElement;
  readonly node: FsNode;
  readonly events: AbortController;
  url?: string;
}

/** 播放磁盘中的单个音频文件，切歌或关闭窗口时撤销旧请求并释放媒体源。 */
export class LocalMusicPlayback {
  private source: AudioSource | undefined;
  private attempt = 0;
  private readonly phase = signal<Phase>('paused');
  private readonly nameState = signal<string | null>(null);
  private readonly positionState = signal(0);
  private readonly durationState = signal(0);

  readonly name = this.nameState.asReadonly();
  readonly position = this.positionState.asReadonly();
  readonly duration = this.durationState.asReadonly();
  readonly failed = computed(() => this.phase() === 'failed');
  readonly running = computed(() => !this.failed() && this.phase() !== 'paused');

  constructor(private readonly read: (path: DiskPath) => Promise<Uint8Array>) {}

  async open(media: HTMLAudioElement, node: FsNode): Promise<void> {
    this.clear();
    const source = { media, node, events: new AbortController() } satisfies AudioSource;
    this.source = source;
    this.nameState.set(node.name);
    if (!node.path) return this.phase.set('failed');
    this.phase.set('loading');
    try {
      const bytes = await this.read(node.path);
      if (source.events.signal.aborted) return;
      this.attach(source, new Blob([bytes.slice()], { type: mimeTypeOf(node.name) }));
      if (this.phase() === 'loading') await this.play(media);
    } catch {
      if (!source.events.signal.aborted) this.phase.set('failed');
    }
  }

  async toggle(): Promise<void> {
    const source = this.source;
    if (!source) return;
    if (this.running()) return this.pause();
    if (this.failed() && (!source.url || source.media.error)) return this.open(source.media, source.node);
    if (!source.url) return this.phase.set('loading');
    await this.play(source.media);
  }

  pause(): void {
    if (!this.running()) return;
    this.attempt++;
    this.source?.media.pause();
    this.phase.set('paused');
  }

  seek(seconds: number): void {
    const media = this.source?.media;
    if (!media || !this.duration()) return;
    media.currentTime = clamp(seconds, 0, this.duration());
    this.sync(media);
  }

  clear(): void {
    this.attempt++;
    const source = this.source;
    this.source = undefined;
    this.nameState.set(null);
    this.positionState.set(0);
    this.durationState.set(0);
    this.phase.set('paused');
    if (!source) return;
    source.events.abort();
    if (!source.url) return;
    source.media.pause();
    source.media.removeAttribute('src');
    source.media.load();
    URL.revokeObjectURL(source.url);
  }

  private attach(source: AudioSource, blob: Blob): void {
    const {
      media,
      events: { signal }
    } = source;
    const sync = () => this.sync(media);
    media.addEventListener('loadedmetadata', sync, { signal });
    media.addEventListener('durationchange', sync, { signal });
    media.addEventListener('timeupdate', sync, { signal });
    media.addEventListener(
      'ended',
      () => {
        sync();
        this.phase.set('paused');
      },
      { signal }
    );
    media.addEventListener(
      'error',
      () => {
        if (!media.error) return;
        this.attempt++;
        this.phase.set('failed');
      },
      { signal }
    );
    source.url = URL.createObjectURL(blob);
    media.src = source.url;
  }

  private async play(media: HTMLAudioElement): Promise<void> {
    const attempt = ++this.attempt;
    this.phase.set('starting');
    try {
      await media.play();
      if (attempt === this.attempt) this.phase.set('playing');
    } catch {
      if (attempt === this.attempt) this.phase.set('failed');
    }
  }

  private sync(media: HTMLAudioElement): void {
    if (Number.isFinite(media.duration)) this.durationState.set(media.duration);
    this.positionState.set(media.currentTime);
  }
}
