import { computed, signal } from '@angular/core';
import type { PodcastEntry } from './podcast-catalog';
import type { PodcastProgress } from './podcast-progress';

export type PodcastTrack = Readonly<{ title: string; url: string }> &
  ({ readonly local: true } | { readonly local: false; readonly entry: PodcastEntry });

type Phase = 'loading' | 'playing' | 'paused' | 'failed';
const RATES = [1, 1.25, 1.5, 2];

/** 存下来的倍速是不是播放器支持的一档。 */
export const isPodcastRate = (value: unknown): value is number => typeof value === 'number' && RATES.includes(value);

export function podcastTime(seconds: number): string {
  const whole = Math.floor(seconds);
  const min = Math.floor(whole / 60);
  const sec = String(whole % 60).padStart(2, '0');
  if (min < 60) return `${min}:${sec}`;
  return `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}:${sec}`;
}

/** 一个窗口只使用一个媒体元素；切换来源时让旧的播放请求失效。 */
export class PodcastPlayback {
  private media: HTMLAudioElement | undefined;
  private request = 0;
  readonly track = signal<PodcastTrack | null>(null);
  readonly phase = signal<Phase>('paused');
  readonly duration = signal(0);
  readonly position = signal(0);
  readonly rate = signal(1);
  readonly running = computed(() => this.phase() === 'playing' || this.phase() === 'loading');
  readonly online = computed(() => {
    const track = this.track();
    return track && !track.local ? track.entry : null;
  });

  /** 换成 `track`，从第 `from` 秒开始（上次听到的地方）；元数据还没到时浏览器记下这个起点，载入后从那里播。 */
  open(media: HTMLAudioElement, track: PodcastTrack, autoplay: boolean, from = 0): void {
    this.releaseTrack();
    this.media = media;
    this.track.set(track);
    media.src = track.url;
    media.currentTime = from;
    this.position.set(from);
    media.playbackRate = this.rate();
    if (autoplay) this.play(media);
  }

  /** 在线单集听到哪里了；本机文件与还不知道时长的不记。 */
  progress(): PodcastProgress | null {
    const entry = this.online();
    const duration = this.duration();
    return entry && duration ? { id: entry.episode.id, position: this.position(), duration } : null;
  }

  toggle(): void {
    const media = this.media;
    if (!media) return;
    if (this.running()) return this.pause();
    if (this.phase() === 'failed') media.load();
    this.play(media);
  }

  pause(): void {
    if (!this.running()) return;
    this.request++;
    this.media?.pause();
    this.phase.set('paused');
  }

  seek(seconds: number): void {
    const media = this.media;
    const duration = this.duration();
    if (!media || !duration) return;
    media.currentTime = Math.max(0, Math.min(seconds, duration));
    this.position.set(media.currentTime);
  }

  sync(): void {
    const media = this.media;
    if (!media || !Number.isFinite(media.duration)) return;
    this.duration.set(media.duration);
    this.position.set(media.currentTime);
  }

  paused(): void {
    if (this.media?.paused && this.phase() === 'playing') this.phase.set('paused');
  }

  ended(): void {
    this.sync();
    this.phase.set('paused');
  }

  failed(): void {
    if (!this.media?.error) return;
    this.request++;
    this.phase.set('failed');
  }

  cycleRate(): void {
    const media = this.media;
    if (!media) return;
    const rate = RATES[(RATES.indexOf(this.rate()) + 1) % RATES.length];
    media.playbackRate = rate;
    this.rate.set(rate);
  }

  clear(): void {
    const media = this.media;
    this.media = undefined;
    this.releaseTrack();
    if (!media) return;
    media.pause();
    media.removeAttribute('src');
    media.load();
  }

  private play(media: HTMLAudioElement): void {
    const id = ++this.request;
    this.phase.set('loading');
    void media.play().then(
      () => {
        if (id === this.request) this.phase.set('playing');
      },
      () => {
        if (id === this.request) this.phase.set('failed');
      }
    );
  }

  private releaseTrack(): void {
    this.request++;
    const track = this.track();
    if (track?.local) URL.revokeObjectURL(track.url);
    this.track.set(null);
    this.phase.set('paused');
    this.duration.set(0);
    this.position.set(0);
  }
}
