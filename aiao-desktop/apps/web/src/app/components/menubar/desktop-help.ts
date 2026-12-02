import { useHelpI18n } from '../../i18n/help-catalog';
import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { PopoverService } from '../../services/popover';

const TOPICS = ['local', 'erase', 'remote', 'permissions', 'shortcuts'] as const;

@Component({
  selector: 'app-desktop-help',
  host: { class: 'pop', role: 'dialog', '[attr.aria-label]': "i18n.t('shell.help.title')" },
  styles: `
    :host {
      width: min(480px, calc(100vw - 16px));
      max-height: calc(100dvh - 60px);
      overflow: auto;
      box-sizing: border-box;
      padding: 16px;
      color: var(--txt);
      background: var(--win);
      user-select: text;
    }
    h2,
    h3 {
      margin: 0 0 6px;
    }
    section {
      margin-block: 14px;
    }
    p {
      margin: 0;
      line-height: 1.45;
    }
    input {
      margin: 4px 0;
      display: block;
      width: 100%;
    }
  `,
  template: `
    <h2>{{ i18n.t('shell.help.title') }}</h2>
    <label
      >{{ i18n.t('shell.help.search') }}
      <input #search [value]="query()" (input)="query.set(search.value)" type="search" />
    </label>
    @for (topic of matching(); track topic.id) {
      <section>
        <h3>{{ topic.title }}</h3>
        <p>{{ topic.text }}</p>
      </section>
    } @empty {
      <p role="status">{{ i18n.t('shell.help.empty') }}</p>
    }
    <button class="btn" (click)="popover.close(true, 'command')" type="button">{{ i18n.t('apps.about.done') }}</button>
  `
})
export class DesktopHelp {
  protected readonly i18n = useHelpI18n();
  protected readonly popover = inject(PopoverService);
  protected readonly query = linkedSignal(() => this.initialQuery());
  protected readonly matching = computed(() => {
    const needle = this.query().trim().toLocaleLowerCase();
    return TOPICS.map(id => ({
      id,
      title: this.i18n.t(`shell.help.${id}.title`),
      text: this.i18n.t(`shell.help.${id}.text`)
    })).filter(topic => `${topic.title} ${topic.text}`.toLocaleLowerCase().includes(needle));
  });
  readonly initialQuery = input('');
}
