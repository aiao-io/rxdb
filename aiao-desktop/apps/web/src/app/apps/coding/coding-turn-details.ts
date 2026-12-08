import { DecimalPipe, PercentPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { useCodingI18n } from '../../i18n/coding-catalog';
import type { CodingContextSnapshot, CodingEnvironmentInfo } from './coding-turn-info';

@Component({
  selector: 'app-coding-turn-details',
  imports: [DecimalPipe, PercentPipe],
  templateUrl: './coding-turn-details.html',
  styleUrl: './coding-turn-details.scss'
})
export class CodingTurnDetails {
  protected readonly i18n = useCodingI18n();
  protected readonly usedPercent = computed(() => {
    const context = this.context();
    return context ? Math.round((context.used / context.limit) * 100) : null;
  });
  readonly environment = input<CodingEnvironmentInfo>();
  readonly context = input<CodingContextSnapshot>();
  readonly busy = input(false);
  readonly target = input.required<string>();
}
