import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, inject, input, signal } from '@angular/core';
import { localWriteFailureMessage } from '../../data/local-write-error';
import { PopoverService } from '../../services/popover';

@Component({
  selector: 'app-new-facetime',
  host: {
    class: 'pop',
    role: 'dialog',
    '[attr.aria-label]': "i18n.t('apps.facetime.newFaceTime')",
    style: 'width: 290px; padding: 12px'
  },
  template: `
    <form (submit)="$event.preventDefault(); go(field.value)">
      <h2>{{ i18n.t('apps.facetime.newFaceTime') }}</h2>
      <label
        >{{ i18n.t('apps.facetime.nameOrEmail') }}
        <input #field [disabled]="busy()" autocomplete="off" required />
      </label>
      @if (error(); as message) {
        <p role="alert">{{ message }}</p>
      }
      <div>
        @for (name of suggestions; track name) {
          <button
            class="btn"
            [attr.data-pick]="name"
            [disabled]="busy()"
            (click)="field.value = name; go(name)"
            tabindex="0"
            type="button"
          >
            {{ name }}
          </button>
        }
      </div>
      <button class="btn pri" [disabled]="busy()" data-go tabindex="0" type="submit">
        {{ i18n.t('apps.facetime.faceTime') }}
      </button>
    </form>
  `
})
export class NewFaceTime {
  private readonly popover = inject(PopoverService);
  protected readonly i18n = useI18n();
  protected readonly suggestions = ['Anna Haro', 'David Taylor', 'Kate Bell', 'Mom'];
  protected readonly busy = signal(false);
  protected readonly error = signal('');
  readonly dial = input.required<(name: string) => Promise<void>>();

  protected async go(name: string): Promise<void> {
    if (this.busy()) return;
    if (!name.trim()) {
      this.error.set(this.i18n.t('error.facetime.enterNameToCall'));
      return;
    }
    const panel = this.popover.active();
    this.busy.set(true);
    try {
      await this.dial()(name.trim());
      if (this.popover.active() === panel) this.popover.close();
    } catch (error) {
      this.error.set(localWriteFailureMessage(error, key => this.i18n.t(key)));
    } finally {
      this.busy.set(false);
    }
  }
}
