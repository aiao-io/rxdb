import { Component, computed, inject, output } from '@angular/core';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectLabel,
  SelectTrigger,
  SelectValue
} from '@ui-sdk/angular/select';

import { useCodingI18n } from '../../i18n/coding-catalog';
import { CladuePairing } from '../../services/cladue-pairing';
import { DesktopWindow } from '../../services/desktop-window';
import { RemoteTargets } from '../../services/remote-targets';
import { WindowManager } from '../../services/window-manager';
import { Icon } from '../../shared/icon';
import { RemoteTargetPane } from '../settings/panes/remote-target-pane';
import { CODING_SESSION } from './coding-session';

/** cladue 的应用内设置页：配置本地 / 远程项目（工作区）、模型与思考强度，并退出应用。 */
@Component({
  selector: 'app-coding-settings',
  imports: [
    Icon,
    RemoteTargetPane,
    Select,
    SelectContent,
    SelectItem,
    SelectItemIndicator,
    SelectLabel,
    SelectTrigger,
    SelectValue
  ],
  host: { '(keydown)': 'onKeydown($event)' },
  templateUrl: './coding-settings.html',
  styleUrl: './coding-settings.scss'
})
export class CodingSettings {
  private readonly windows = inject(WindowManager);
  private readonly win = inject(DesktopWindow);
  protected readonly i18n = useCodingI18n();
  protected readonly chat = inject(CODING_SESSION);
  protected readonly registry = inject(RemoteTargets);
  protected readonly pairing = inject(CladuePairing);
  protected readonly localConnected = computed(() => this.chat.targetId() === null && this.chat.ready());
  protected readonly rememberedPairing = this.pairing.record;
  readonly back = output<void>();

  protected statusText(status: string): string {
    return this.i18n.t(`apps.coding.${status}`);
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.defaultPrevented || event.isComposing) return;
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    this.back.emit();
  }

  /** 已知 Claude 模型编号显示为简短名称（Opus 5.5），其余原样展示。 */
  protected modelLabel(id: string): string {
    const match = /^claude-(fable|opus|sonnet|haiku)-(\d+)(?:-(\d+))?$/u.exec(id);
    if (!match) return id;
    const family = match[1];
    const version = match[3] ? `${match[2]}.${match[3]}` : match[2];
    return `${family[0].toUpperCase()}${family.slice(1)} ${version}`;
  }

  protected effortLabel(level: string): string {
    return this.i18n.t(`apps.coding.effort${level[0].toUpperCase()}${level.slice(1)}`);
  }

  protected selectModel(value: string): void {
    this.chat.selectModel(value || null);
  }

  protected selectEffort(value: string): void {
    this.chat.selectEffort(value || null);
  }

  protected disconnect(): void {
    this.chat.disconnect();
    void this.pairing.clear();
  }

  /** 本地项目连接：未连接时直接配对本机网关，已连远程目标时走环境切换。 */
  protected connectLocal(port: HTMLInputElement, code: HTMLInputElement): void {
    if (!this.chat.canSwitchSession()) return;
    const value = code.value;
    code.value = '';
    if (this.chat.ready()) void this.chat.switchEnvironment(this.registry, null, port.value, value);
    else void this.chat.connect(port.value, value);
  }

  protected quitApp(): void {
    this.disconnect();
    this.windows.close(this.win.id);
  }
}
