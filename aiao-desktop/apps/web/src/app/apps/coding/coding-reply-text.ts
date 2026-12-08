import { Component, ViewEncapsulation, computed, input } from '@angular/core';
import { renderCodingMarkdown } from './coding-markdown';

@Component({
  selector: 'app-coding-reply-text',
  template: '<div [innerHTML]="html()"></div>',
  styleUrl: './coding-reply-text.scss',
  encapsulation: ViewEncapsulation.None
})
export class CodingReplyText {
  protected readonly html = computed(() => renderCodingMarkdown(this.text()));
  readonly text = input.required<string>();
}
