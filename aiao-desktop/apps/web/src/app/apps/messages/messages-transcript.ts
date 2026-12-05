import { Component, ElementRef, afterRenderEffect, inject, input } from '@angular/core';

import type { ChatLine } from './messages-model';

@Component({
  selector: 'app-messages-transcript',
  host: { class: 'msg-body scroll', role: 'log', 'data-cbody': '' },
  template: `
    @let messages = lines();
    @for (line of messages; track $index) {
      <div class="bub" [class.me]="line.from === 'me'" [class.tail]="$last || line.from !== messages[$index + 1].from">
        {{ line.text }}
      </div>
    }
  `,
  styleUrl: './messages-transcript.scss'
})
export class MessagesTranscript {
  readonly lines = input.required<readonly ChatLine[]>();

  constructor() {
    const { nativeElement: log } = inject<ElementRef<HTMLElement>>(ElementRef);
    afterRenderEffect(() => {
      this.lines();
      log.scrollTop = log.scrollHeight;
    });
  }
}
