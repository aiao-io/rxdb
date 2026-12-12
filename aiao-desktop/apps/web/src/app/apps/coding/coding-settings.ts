import { Component, computed, inject, output } from '@angular/core';
import { useCodingI18n } from '../../i18n/coding-catalog';
import { CladuePairing, type LocalCladuePairingRecord } from '../../services/cladue-pairing';
import { DesktopWindow } from '../../services/desktop-window';
import { RemoteTargets } from '../../services/remote-targets';
import { WindowManager } from '../../services/window-manager';
import { FocusTrap } from '../../shared/focus-trap';
import { Icon } from '../../shared/icon';
import { RemoteTargetPane } from '../settings/panes/remote-target-pane';
import { CodingModelControls } from './coding-model-controls';
import { CODING_SESSION } from './coding-session';

/** cladue 的应用内设置页：配置本地 / 远程项目（工作区）、模型与思考强度，并退出应用。打开时焦点进入弹窗，Tab 不漏到被遮住的界面。 */
@Component({
  selector: 'app-coding-settings',
  imports: [CodingModelControls, FocusTrap, Icon, RemoteTargetPane],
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

  protected disconnect(): void {
    this.chat.disconnectAndForget();
  }

  /** 本地项目连接：未连接时直接配对本机网关，已连远程目标时走环境切换。 */
  protected connectLocal(port: HTMLInputElement, code: HTMLInputElement): void {
    if (!this.chat.canSwitchSession()) return;
    const value = code.value;
    code.value = '';
    this.connectSavedRuntime({ port: port.value, code: value });
  }

  protected connectSavedRuntime({ port, code }: LocalCladuePairingRecord): void {
    if (
      !this.chat.canSwitchSession() ||
      this.chat.status() === 'connecting' ||
      this.chat.environmentSwitch() === 'connecting'
    )
      return;
    if (this.chat.ready()) void this.chat.switchEnvironment(this.registry, null, port, code);
    else void this.chat.connect(port, code);
  }

  protected quitApp(): void {
    this.chat.disconnect();
    this.windows.close(this.win.id);
  }
}
