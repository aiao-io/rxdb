import { Component, ElementRef, inject, input, output, signal, viewChild } from '@angular/core';

import { useCodingI18n } from '../../i18n/coding-catalog';
import { PopoverService } from '../../services/popover';
import type { RemoteTarget } from '../../services/remote-targets';
import { Icon } from '../../shared/icon';
import { environmentMenu, environmentName, environmentTitle } from './coding-environment-menu';

/**
 * 侧栏底部的环境行（对齐真实 Claude 桌面端）：显示当前运行位置「这台电脑」或已登记的远程目标，
 * 点击后向上弹出环境列表，列表最下面是「新建环境」。
 */
@Component({
  selector: 'app-coding-environment',
  imports: [Icon],
  templateUrl: './coding-environment.html',
  styleUrl: './coding-environment.scss'
})
export class CodingEnvironment {
  private readonly popover = inject(PopoverService);
  private readonly menuOpenState = signal(false);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');

  protected readonly i18n = useCodingI18n();
  protected readonly menuOpen = this.menuOpenState.asReadonly();

  /** 已登记的远程目标（含 coding 能力）；本机环境不在其中。 */
  readonly targets = input.required<readonly RemoteTarget[]>();
  /** 当前连接的目标 id；本机网关为 null。 */
  readonly currentId = input<string | null>(null);
  readonly ready = input(false);
  /** 已翻译的连接状态文案。 */
  readonly status = input('');
  /** 会话不可切换时（连接中、忙碌）菜单项全部禁用。 */
  readonly canSwitch = input(true);

  /** 选中菜单里的环境：null 是本机，否则是目标 id。 */
  readonly chosen = output<string | null>();
  /** 菜单最下面的「新建环境」被点击。 */
  readonly newEnvironment = output<void>();

  /** 把焦点放回环境行：从这里打开的「新建环境」对话框关闭后由宿主调用。 */
  focus(): void {
    this.trigger().nativeElement.focus({ preventScroll: true });
  }

  protected label(): string {
    return environmentName(this.targets(), this.currentId(), this.i18n.t('apps.coding.localEnvironment'));
  }

  protected title(): string | null {
    return environmentTitle(this.targets(), this.currentId());
  }

  protected toggleMenu(trigger: HTMLButtonElement): void {
    if (this.menuOpen()) {
      this.popover.close(false, 'dismiss');
      return;
    }
    const rect = trigger.getBoundingClientRect();
    this.popover.openMenu(
      environmentMenu({
        targets: this.targets(),
        currentId: this.currentId(),
        canSwitch: this.canSwitch(),
        localLabel: this.i18n.t('apps.coding.localEnvironment'),
        newEnvironmentLabel: this.i18n.t('apps.coding.newEnvironment'),
        onChosen: id => this.chosen.emit(id),
        onNewEnvironment: () => this.newEnvironment.emit()
      }),
      {
        x: rect.left,
        y: rect.top,
        above: true,
        origin: 'bottom left',
        label: this.i18n.t('apps.coding.environments'),
        onClose: () => this.menuOpenState.set(false)
      }
    );
    this.menuOpenState.set(true);
  }
}
