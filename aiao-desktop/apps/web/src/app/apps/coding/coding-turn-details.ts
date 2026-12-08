import { DecimalPipe, PercentPipe } from '@angular/common';
import { Component, computed, ElementRef, input, output, viewChild } from '@angular/core';
import { useCodingI18n } from '../../i18n/coding-catalog';
import { Icon } from '../../shared/icon';
import { folderName } from './coding-folders';
import { contextPercent, type CodingContextSnapshot, type CodingEnvironmentInfo } from './coding-turn-info';

@Component({
  selector: 'app-coding-turn-details',
  imports: [DecimalPipe, Icon, PercentPipe],
  host: { '(keydown.escape)': 'close($event)' },
  templateUrl: './coding-turn-details.html',
  styleUrl: './coding-turn-details.scss'
})
export class CodingTurnDetails {
  private readonly contextSection = viewChild.required<ElementRef<HTMLDetailsElement>>('contextSection');
  private readonly contextHeading = viewChild.required<ElementRef<HTMLElement>>('contextHeading');
  protected readonly i18n = useCodingI18n();
  protected readonly usedPercent = computed(() => contextPercent(this.context()));
  protected readonly folderPath = computed(() => this.environment()?.projectPath ?? this.projectPath());
  protected readonly folderLabel = computed(() => {
    const path = this.folderPath();
    return path ? folderName(path) : this.folder();
  });
  readonly environment = input<CodingEnvironmentInfo>();
  readonly context = input<CodingContextSnapshot>();
  readonly busy = input(false);
  readonly hasConversation = input(false);
  readonly target = input.required<string>();
  readonly folder = input.required<string>();
  readonly projectPath = input<string | null>(null);
  readonly branch = input<string>();
  readonly dismissed = output<void>();

  focusContext(): void {
    this.contextSection().nativeElement.open = true;
    this.contextHeading().nativeElement.focus();
  }

  protected close(event: Event): void {
    if (event instanceof KeyboardEvent && event.isComposing) return;
    event.preventDefault();
    event.stopPropagation();
    this.dismissed.emit();
  }
}
