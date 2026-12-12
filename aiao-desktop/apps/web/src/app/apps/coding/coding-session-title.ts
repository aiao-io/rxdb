import {
  afterRenderEffect,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  linkedSignal,
  viewChild
} from '@angular/core';
import { useCodingI18n } from '../../i18n/coding-catalog';
import { Icon } from '../../shared/icon';
import { CODING_SESSION } from './coding-session';

@Component({
  selector: 'app-coding-session-title',
  imports: [Icon],
  templateUrl: './coding-session-title.html',
  styleUrl: './coding-session-title.scss'
})
export class CodingSessionTitle {
  private readonly destroy = inject(DestroyRef);
  private readonly field = viewChild<ElementRef<HTMLInputElement>>('titleField');
  private readonly button = viewChild<ElementRef<HTMLButtonElement>>('titleButton');
  private restoreFocus = false;
  protected readonly chat = inject(CODING_SESSION);
  protected readonly i18n = useCodingI18n();
  protected readonly editing = linkedSignal<string | undefined, { title: string; failed: boolean } | null>({
    source: () => (this.chat.canRenameSession() ? this.sessionId() : undefined),
    computation: () => null
  });
  readonly sessionId = input<string>();
  readonly title = input.required<string>();

  constructor() {
    afterRenderEffect(() => {
      const field = this.field()?.nativeElement;
      if (field) {
        field.focus();
        field.select();
      } else if (this.restoreFocus) {
        this.button()?.nativeElement.focus();
        this.restoreFocus = false;
      }
    });
  }

  protected begin(): void {
    const id = this.sessionId();
    if (!id) return;
    this.editing.set({ title: this.title().replace(/\s+/gu, ' ').trim().slice(0, 120), failed: false });
  }

  protected async save(id: string, value: string): Promise<void> {
    if (this.chat.renaming()) return;
    const saved = await this.chat.renameSession(id, value);
    if (this.destroy.destroyed || this.sessionId() !== id || !this.editing()) return;
    if (saved) this.closeEditor();
    else this.editing.update(editor => editor && { ...editor, failed: true });
  }

  protected finish(event?: Event): void {
    event?.preventDefault();
    event?.stopPropagation();
    if (!this.chat.renaming()) this.closeEditor();
  }

  private closeEditor(): void {
    this.restoreFocus = true;
    this.editing.set(null);
  }
}
