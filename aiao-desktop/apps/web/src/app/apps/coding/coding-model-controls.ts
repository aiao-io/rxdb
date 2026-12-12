import { Component, computed, inject, input } from '@angular/core';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue
} from '@ui-sdk/angular/select';

import { useCodingI18n } from '../../i18n/coding-catalog';
import { Icon } from '../../shared/icon';
import { CODING_SESSION } from './coding-session';

@Component({
  selector: 'app-coding-model-controls',
  imports: [Icon, Select, SelectContent, SelectItem, SelectItemIndicator, SelectTrigger, SelectValue],
  host: { '[class.compact]': 'compact()' },
  templateUrl: './coding-model-controls.html',
  styleUrl: './coding-model-controls.scss'
})
export class CodingModelControls {
  protected readonly i18n = useCodingI18n();
  protected readonly chat = inject(CODING_SESSION);
  protected readonly locked = computed(() => this.disabled() || !this.chat.canSubmitToProject());
  protected readonly selectPosition = computed(() => ({
    side: this.compact() ? ('top' as const) : ('bottom' as const),
    align: this.compact() ? ('end' as const) : ('start' as const),
    sideOffset: 4
  }));

  readonly compact = input(false);
  readonly disabled = input(false);

  protected effortLabel(level: string): string {
    return this.i18n.t(`apps.coding.effort${level[0].toUpperCase()}${level.slice(1)}`);
  }

  protected selectModel(value: string): void {
    this.chat.selectModel(value || null);
  }

  protected selectEffort(value: string): void {
    this.chat.selectEffort(value || null);
  }
}
