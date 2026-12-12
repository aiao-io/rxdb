import { Component, input } from '@angular/core';

import { Icon } from './icon';

@Component({
  selector: 'app-file-drag-preview',
  imports: [Icon],
  host: { 'aria-hidden': 'true' },
  template: `
    @for (icon of icons(); track $index; let layer = $index) {
      <svg [appIcon]="icon" [style.--layer]="layer"></svg>
    }
    <span>{{ count() }}</span>
  `,
  styles: `
    :host {
      display: block;
      position: relative;
      width: 62px;
      height: 62px;
      pointer-events: none;
    }
    svg {
      position: absolute;
      inset: calc(var(--layer) * 6px) auto auto calc(var(--layer) * 6px);
      z-index: calc(3 - var(--layer));
      width: 48px;
      height: 48px;
      opacity: calc(1 - var(--layer) * 0.12);
      filter: drop-shadow(0 2px 3px #0006);
    }
    span {
      position: absolute;
      z-index: 4;
      top: 0;
      right: 0;
      min-width: 20px;
      padding-inline: 4px;
      border: 1px solid #fff;
      border-radius: 999px;
      background: #cc192c;
      color: #fff;
      font-size: 12px;
      font-weight: 700;
      line-height: 18px;
      text-align: center;
    }
  `
})
export class FileDragPreview {
  readonly icons = input.required<readonly string[]>();
  readonly count = input.required<number>();
}
