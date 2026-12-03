import { Component, inject, signal } from '@angular/core';
import { useCodingI18n } from '../../../i18n/coding-catalog';
import { useTargetCatalog } from '../../../i18n/targets-catalog';
import { RemoteTargets, TARGET_CAPABILITIES } from '../../../services/remote-targets';
import { CODING_SESSION } from '../../coding/coding-session';

@Component({
  selector: 'app-remote-target-pane',
  providers: [RemoteTargets],
  template: `
    <section [attr.aria-label]="i18n.t('targets.title')">
      <h3>{{ i18n.t('targets.title') }}</h3>
      <ul>
        @for (target of registry.entries(); track target.id) {
          <li [attr.data-target-id]="target.id">
            <strong>{{ target.name }}</strong> · {{ target.system }} ·
            {{ target.id === chat.targetId() ? statusText() : i18n.t('targets.disconnected') }}
            <div>{{ target.address }}</div>
            @for (cap of target.capabilities; track cap) {
              <span>{{ i18n.t(capKeys[cap]) }} </span>
            }
            @if (target.capabilities.includes('coding')) {
              @if (target.id === chat.targetId() && chat.connectionId(); as connection) {
                <div data-connection-id>{{ connection }}</div>
                <button (click)="chat.disconnect()" type="button">{{ coding.t('apps.coding.disconnect') }}</button>
              } @else {
                <form (submit)="$event.preventDefault(); connect(target.id, code)">
                  <label
                    >{{ coding.t('apps.coding.code') }} <input #code autocomplete="off" required type="password"
                  /></label>
                  <button [disabled]="chat.status() === 'connecting'" type="submit">
                    {{ coding.t('apps.coding.connect') }}
                  </button>
                </form>
              }
            }
          </li>
        } @empty {
          <li>{{ i18n.t('targets.empty') }}</li>
        }
      </ul>
      <form #form (submit)="$event.preventDefault(); register(form)">
        <label>{{ i18n.t('targets.name') }} <input maxlength="100" name="name" required /></label>
        <label>{{ i18n.t('targets.system') }} <input maxlength="100" name="system" required /></label>
        <label>{{ i18n.t('targets.address') }} <input name="address" required type="url" /></label>
        <fieldset>
          <legend>{{ i18n.t('targets.capabilities') }}</legend>
          @for (cap of capabilities; track cap) {
            <label><input [value]="cap" name="cap" type="checkbox" /> {{ i18n.t(capKeys[cap]) }}</label>
          }
        </fieldset>
        <label><input name="authorized" required type="checkbox" /> {{ i18n.t('targets.consent') }}</label>
        <button [disabled]="saving()" type="submit">{{ i18n.t('targets.register') }}</button>
        @if (error(); as key) {
          <p role="alert">{{ i18n.t(key) }}</p>
        }
      </form>
    </section>
  `,
  styles: `
    section {
      padding: 12px;
    }
    label {
      display: block;
      margin-block: 6px;
    }
    input[type='url'] {
      width: min(100%, 24em);
    }
    li {
      overflow-wrap: anywhere;
    }
  `
})
export class RemoteTargetPane {
  protected readonly i18n = useTargetCatalog();
  protected readonly coding = useCodingI18n();
  protected readonly chat = inject(CODING_SESSION);
  protected readonly registry = inject(RemoteTargets);
  protected readonly capKeys = { coding: 'targets.coding', terminal: 'targets.terminal', overlay: 'targets.overlay' };
  protected readonly capabilities = TARGET_CAPABILITIES;
  protected readonly saving = signal(false);
  protected readonly error = signal('');

  protected statusText(): string {
    return this.coding.t(`apps.coding.${this.chat.status()}`);
  }

  protected connect(id: string, input: HTMLInputElement): void {
    const code = input.value;
    input.value = '';
    void this.chat.connectTarget(this.registry, id, code);
  }

  protected async register(form: HTMLFormElement): Promise<void> {
    if (this.saving()) return;
    this.saving.set(true);
    this.error.set('');
    const data = new FormData(form);
    try {
      await this.registry.register({
        name: String(data.get('name')),
        system: String(data.get('system')),
        address: String(data.get('address')),
        capabilities: data.getAll('cap').map(String),
        authorized: data.has('authorized')
      });
      form.reset();
    } catch (error) {
      const reason = error instanceof Error ? error.message : '';
      const keys: Record<string, string> = {
        address: 'targets.addressError',
        invalid: 'targets.invalid',
        duplicate: 'targets.duplicate'
      };
      this.error.set(keys[reason] ?? 'targets.saveError');
    } finally {
      this.saving.set(false);
    }
  }
}
