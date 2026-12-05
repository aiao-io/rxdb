import { Component, computed, input, model, output } from '@angular/core';
import {
  Slider as SdkSlider,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
  SliderValueChange,
  SliderValueCommit
} from '@ui-sdk/angular/slider';

import { sliderValue } from '../services/focus-order';
import { clamp } from './format';

@Component({
  selector: 'app-slider',
  imports: [SdkSlider, SliderControl, SliderIndicator, SliderThumb, SliderTrack],
  host: { class: 'sl' },
  template: `
    <div
      class="sl-base"
      [format]="format"
      [largeStep]="10"
      [step]="0.001"
      [value]="percent()"
      (beforeValueChange)="key($event)"
      (valueChange)="update($event)"
      (valueCommit)="commit($event)"
      uiSlider
    >
      <div class="sl-control" uiSliderControl>
        <div class="trk" uiSliderTrack><div class="fil" uiSliderIndicator></div></div>
        <div class="kn" [aria-label]="label()" uiSliderThumb></div>
      </div>
    </div>
  `
})
export class Slider {
  protected readonly percent = computed(() => clamp(this.value(), 0, 1) * 100);
  readonly value = model(0);
  readonly label = input('');
  readonly release = output<number>();
  protected readonly format = (value: number): string => `${Math.round(value)}%`;

  protected update(value: number | number[]): void {
    if (typeof value === 'number') this.value.set(value / 100);
  }

  protected commit(event: SliderValueCommit): void {
    if (typeof event.value === 'number' && event.reason !== 'step-key') this.release.emit(event.value / 100);
  }

  protected key(event: SliderValueChange): void {
    if (event.reason !== 'step-key' || !(event.event instanceof KeyboardEvent)) return;
    event.cancel();
    const next = sliderValue(event.event.key, this.percent() / 100);
    if (next === null || next === this.value()) return;
    this.value.set(next);
    this.release.emit(next);
  }
}
