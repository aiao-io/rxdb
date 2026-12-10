import { Component, ViewEncapsulation, computed, input } from '@angular/core';
import { renderCodingMarkdown } from './coding-markdown';
import { CodingReplyCode } from './coding-reply-code';

@Component({
  selector: 'app-coding-reply-text',
  imports: [CodingReplyCode],
  template: `
    @for (block of blocks(); track $index) {
      @if (block.kind === 'code') {
        <app-coding-reply-code [block]="block" />
      } @else {
        <div class="reply-prose" [innerHTML]="block.html"></div>
      }
    }
  `,
  styleUrl: './coding-reply-text.scss',
  encapsulation: ViewEncapsulation.None
})
export class CodingReplyText {
  protected readonly blocks = computed(() => renderCodingMarkdown(this.text()));
  readonly text = input.required<string>();
}
