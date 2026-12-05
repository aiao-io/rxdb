import { NgOptimizedImage } from '@angular/common';
import { Component, ElementRef, input, output, viewChild } from '@angular/core';
import { usePodcastsI18n } from '../../i18n/podcasts-catalog';
import { useShelfI18n } from '../../i18n/shelf-catalog';
import { Icon } from '../../shared/icon';
import { type PodcastPlayback, type PodcastTrack, podcastTime } from './podcast-playback';

@Component({
  selector: 'app-podcast-player',
  imports: [Icon, NgOptimizedImage],
  templateUrl: './podcast-player.html',
  styleUrl: './podcast-player.scss'
})
export class PodcastPlayer {
  private readonly media = viewChild.required<ElementRef<HTMLAudioElement>>('media');
  protected readonly i18n = usePodcastsI18n();
  protected readonly shelfI18n = useShelfI18n();
  protected readonly time = podcastTime;
  readonly playback = input.required<PodcastPlayback>();
  readonly dismiss = output<void>();

  open(track: PodcastTrack, autoplay: boolean): void {
    this.playback().open(this.media().nativeElement, track, autoplay);
  }
}
