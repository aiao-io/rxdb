import { Component, computed, input } from '@angular/core';
import { useCodingI18n } from '../../i18n/coding-catalog';
import { diffHunksOf, diffLines, linesOf } from '../github/github-diff';

@Component({
  selector: 'app-coding-edit-review',
  templateUrl: './coding-edit-review.html',
  styleUrl: './coding-edit-review.scss'
})
export class CodingEditReview {
  protected readonly i18n = useCodingI18n();
  protected readonly hunks = computed(() => diffHunksOf(diffLines(linesOf(this.previous()), linesOf(this.proposed()))));
  protected readonly newlineChange = computed(() => {
    const previous = this.previous();
    const proposed = this.proposed();
    if (!previous || !proposed || previous.endsWith('\n') === proposed.endsWith('\n')) return null;
    return proposed.endsWith('\n') ? 'apps.coding.finalNewlineAdded' : 'apps.coding.finalNewlineRemoved';
  });

  readonly previous = input.required<string | null>();
  readonly proposed = input.required<string | null>();
  readonly label = input('apps.coding.proposedChanges');

  protected visibleLine(text: string | null): string {
    return text?.replace(/\r/g, '␍') ?? '';
  }
}
