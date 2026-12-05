import { afterNextRender, Component, effect, ElementRef, input, output, signal, viewChild } from '@angular/core';
import { useShelfI18n } from '../../../i18n/shelf-catalog';
import { Icon } from '../../../shared/icon';
import type { TvSelection } from './tv-channels';
import { connectTvStream, type TvPlaybackState } from './tv-playback';
import type { TvProgress } from './tv-progress';

@Component({
  selector: 'app-tv-streams',
  imports: [Icon],
  templateUrl: './tv-streams.html',
  styleUrl: './tv-streams.scss',
  host: { '(keydown.escape)': 'escape($event)' }
})
export class TvStreams {
  private readonly player = viewChild.required<ElementRef<HTMLVideoElement>>('player');
  private readonly back = viewChild.required<ElementRef<HTMLButtonElement>>('back');
  private position: number | undefined;
  protected readonly i18n = useShelfI18n();
  protected readonly state = signal<TvPlaybackState | 'loading'>('loading');
  protected readonly attempt = signal(0);
  readonly selection = input.required<TvSelection>();
  readonly closed = output<void>();
  readonly playbackProgress = output<TvProgress>();

  constructor() {
    afterNextRender(() => this.back().nativeElement.focus());
    effect(onCleanup => {
      this.attempt();
      const { channel, position } = this.selection();
      const player = this.player().nativeElement;
      onCleanup(connectTvStream(player, channel.url, state => this.state.set(state), this.position ?? position));
    });
  }

  protected retry(): void {
    this.back().nativeElement.focus();
    this.state.set('loading');
    this.attempt.update(count => count + 1);
  }

  protected remember(player: HTMLVideoElement): void {
    const { channel } = this.selection();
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
