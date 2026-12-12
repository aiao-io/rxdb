import { Component, input, linkedSignal } from '@angular/core';
import { useCodingI18n } from '../../i18n/coding-catalog';
import { browserClipboard } from '../../services/browser-clipboard';
import { Icon } from '../../shared/icon';
import type { CodingCodeBlock } from './coding-markdown';

@Component({
  selector: 'app-coding-reply-code',
  imports: [Icon],
  template: `
    <div class="reply-code-toolbar">
      <span>{{ block().language }}</span>
      <span class="reply-code-status" role="status">
        @if (copyStatus() === 'copied') {
          {{ i18n.t('apps.coding.codeCopied') }}
        } @else if (copyStatus() === 'failed') {
          {{ i18n.t('apps.coding.codeCopyFailed') }}
        }
      </span>
      <button
        [attr.aria-label]="i18n.t('apps.coding.copyCode')"
        [title]="i18n.t('apps.coding.copyCode')"
        (click)="copy()"
        tabindex="0"
        type="button"
      >
        <svg appIcon="g-docs"></svg>
      </button>
    </div>
    <pre><code [innerHTML]="block().html"></code></pre>
  `
})
export class CodingReplyCode {
  protected readonly i18n = useCodingI18n();
  protected readonly copyStatus = linkedSignal({
    source: () => this.block().source,
    computation: (): 'idle' | 'copied' | 'failed' => 'idle'
  });
  readonly block = input.required<CodingCodeBlock>();

  protected async copy(): Promise<void> {
    const source = this.block().source;
    let status: 'copied' | 'failed';
    try {
      await browserClipboard().writeText(source);
      status = 'copied';
    } catch {
      status = 'failed';
    }
    if (this.block().source === source) this.copyStatus.set(status);
  }
}
