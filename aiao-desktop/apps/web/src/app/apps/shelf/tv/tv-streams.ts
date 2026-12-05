import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild
} from '@angular/core';
import { mimeTypeOf } from '../../../disk/disk-kinds';
import { useShelfI18n } from '../../../i18n/shelf-catalog';
import { FileSystem } from '../../../services/file-system';
import { Icon } from '../../../shared/icon';
import type { TvSelection } from './tv-channels';
import { connectTvFile, connectTvStream, type TvPlaybackState } from './tv-playback';
import type { TvProgress } from './tv-progress';

@Component({
  selector: 'app-tv-streams',
  imports: [Icon],
  templateUrl: './tv-streams.html',
  styleUrl: './tv-streams.scss',
  host: { '(keydown.escape)': 'escape($event)' }
})
export class TvStreams {
  private readonly fs = inject(FileSystem);
  private readonly player = viewChild.required<ElementRef<HTMLVideoElement>>('player');
  private readonly back = viewChild.required<ElementRef<HTMLButtonElement>>('back');
  private position: number | undefined;
  protected readonly i18n = useShelfI18n();
  protected readonly state = signal<TvPlaybackState | 'loading'>('loading');
  protected readonly attempt = signal(0);
  protected readonly title = computed(() => {
    const selection = this.selection();
    return selection.kind === 'file' ? selection.file.name : selection.channel.name;
  });
  readonly selection = input.required<TvSelection>();
  readonly closed = output<void>();
  readonly playbackProgress = output<TvProgress>();

  constructor() {
    afterNextRender(() => this.back().nativeElement.focus());
    effect(onCleanup => {
      this.attempt();
      const selection = this.selection();
      const player = this.player().nativeElement;
      const setState = (state: TvPlaybackState) => this.state.set(state);
      if (selection.kind === 'file') {
        const { name, path } = selection.file;
        onCleanup(connectTvFile(player, this.fs.read(path), mimeTypeOf(name), setState));
        return;
      }
      onCleanup(connectTvStream(player, selection.channel.url, setState, this.position ?? selection.position));
    });
  }

  protected retry(): void {
    this.back().nativeElement.focus();
    this.state.set('loading');
    this.attempt.update(count => count + 1);
  }

  protected remember(player: HTMLVideoElement): void {
    const selection = this.selection();
    if (selection.kind !== 'stream') return;
    const { channel } = selection;
    if (channel.kind !== 'film' || !Number.isFinite(player.duration) || !player.currentTime) return;
    const position = player.ended ? player.duration : player.currentTime;
    this.position = position;
    this.playbackProgress.emit({ id: channel.id, position, duration: player.duration });
  }

  protected close(): void {
    this.remember(this.player().nativeElement);
    this.closed.emit();
  }

  protected escape(event: Event): void {
    if (this.player().nativeElement.ownerDocument.fullscreenElement) return;
    event.stopPropagation();
    this.close();
  }
}
