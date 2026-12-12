import { NgOptimizedImage } from '@angular/common';
import { Component, ElementRef, input, linkedSignal, output, viewChild } from '@angular/core';
import {
  Slider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  type SliderValueCommit
} from '@ui-sdk/angular/slider';
import { usePodcastsI18n } from '../../i18n/podcasts-catalog';
import { useShelfI18n } from '../../i18n/shelf-catalog';
import { Icon } from '../../shared/icon';
import { type PodcastPlayback, type PodcastTrack, podcastTime } from './podcast-playback';

@Component({
  selector: 'app-podcast-player',
  imports: [Icon, NgOptimizedImage, Slider, SliderControl, SliderIndicator, SliderThumb, SliderTrack],
  templateUrl: './podcast-player.html',
  styleUrl: './podcast-player.scss'
})
export class PodcastPlayer {
  private readonly media = viewChild.required<ElementRef<HTMLAudioElement>>('media');
  protected readonly i18n = usePodcastsI18n();
  protected readonly shelfI18n = useShelfI18n();
  protected readonly time = podcastTime;
  protected readonly scrub = linkedSignal({
    source: () => this.playback().track(),
    computation: (): number | null => null
  });
  readonly playback = input.required<PodcastPlayback>();
  readonly dismiss = output<void>();

  open(track: PodcastTrack, autoplay: boolean, from = 0): void {
    this.playback().open(this.media().nativeElement, track, autoplay, from);
  }

  protected previewPosition(value: number | number[]): void {
    if (typeof value === 'number') this.scrub.set(value);
  }

  protected commitPosition(event: SliderValueCommit): void {
    this.scrub.set(null);
    if (typeof event.value === 'number') this.playback().seek(event.value);
  }
}
