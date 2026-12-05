import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, computed, inject, signal } from '@angular/core';

import { PopoverService } from '../../../services/popover';
import { DockPosition, MinimizeEffect, SystemState } from '../../../services/system-state';
import { Icon } from '../../../shared/icon';
import { Slider } from '../../../shared/slider';
import { ToggleSwitch } from '../toggle-switch';

/** Dock 尺寸滑块的取值范围：34～78px。 */
const SIZE_MIN = 34;
const SIZE_SPAN = 44;
/** 放大倍数的取值范围：1～1.9 倍。 */
const MAG_SPAN = 0.9;

const POSITION_LABELS: Readonly<Record<DockPosition, string>> = {
  bottom: 'settings.dock.bottom',
  left: 'settings.dock.left',
  right: 'settings.dock.right'
};
const MINIMIZE_LABELS: Readonly<Record<MinimizeEffect, string>> = {
  genie: 'settings.dock.genie',
  scale: 'settings.dock.scale'
};

/** 桌面与 Dock：大小、放大、位置、自动隐藏与动画。Dock 自己监听系统状态，这里只写系统状态。 */
@Component({
  selector: 'app-dock-pane',
  imports: [Icon, Slider, ToggleSwitch],
  host: { style: 'display: contents' },
  template: `
    <div class="st-label">{{ i18n.t('settings.dock.heading') }}</div>
    <div class="st-group">
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.dock.size') }}</div>
        <div class="rt">
          <span style="font-size: 11px; color: var(--txt-2)">{{ i18n.t('shell.appearance.sidebarSmall') }}</span>
          <app-slider
            [label]="i18n.t('settings.dock.sizeLabel')"
            [value]="size()"
            (valueChange)="resize($event)"
            data-slider="dsize"
            style="max-width: 220px"
          />
          <span style="font-size: 11px; color: var(--txt-2)">{{ i18n.t('shell.appearance.sidebarLarge') }}</span>
        </div>
      </div>
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.dock.magnification') }}</div>
        <div class="rt">
          <span style="font-size: 11px; color: var(--txt-2)">{{ i18n.t('shell.controlCentre.off') }}</span>
          <app-slider
            [label]="i18n.t('settings.dock.magnification')"
            [value]="(system.dockMag() - 1) / magSpan"
            (valueChange)="magnify($event)"
            data-slider="dmag"
            style="max-width: 220px"
          />
          <span style="font-size: 11px; color: var(--txt-2)">{{ i18n.t('shell.appearance.sidebarLarge') }}</span>
        </div>
      </div>
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.dock.enableMagnification') }}</div>
        <div class="rt">
          <button
            [(appSwitch)]="system.dockMagOn"
            [attr.aria-label]="i18n.t('settings.dock.magnification')"
            data-k="mag"
            type="button"
          ></button>
        </div>
      </div>
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.dock.position') }}</div>
        <div class="rt">
          <button class="btn" #pos (click)="pickPosition(pos)" data-pick="dockPosition">
            {{ positionLabel() }} <svg appIcon="g-chev-d"></svg>
          </button>
        </div>
      </div>
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.dock.minimise') }}</div>
        <div class="rt">
          <button class="btn" #fx (click)="pickMinimizeEffect(fx)" data-pick="minimizeEffect">
            {{ minimizeLabel() }} <svg appIcon="g-chev-d"></svg>
          </button>
        </div>
      </div>
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.dock.autoHide') }}</div>
        <div class="rt">
          <button
            [(appSwitch)]="system.dockAutoHide"
            [attr.aria-label]="i18n.t('settings.dock.autoHide')"
            data-k="autohide"
            type="button"
          ></button>
        </div>
      </div>
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.dock.animateOpen') }}</div>
        <div class="rt">
          <button
            [(appSwitch)]="system.dockAnimateOpen"
            [attr.aria-label]="i18n.t('settings.dock.animateOpenLabel')"
            data-k="anim"
            type="button"
          ></button>
        </div>
      </div>
      <div class="st-item">
        <div class="lb">{{ i18n.t('settings.dock.showIndicators') }}</div>
        <div class="rt">
          <button
            [(appSwitch)]="system.dockShowIndicators"
            [attr.aria-label]="i18n.t('settings.dock.showIndicators')"
            data-k="ind"
            type="button"
          ></button>
        </div>
      </div>
    </div>
  `
})
export class DockPane {
  private readonly popover = inject(PopoverService);

  protected readonly i18n = useI18n();
  protected readonly system = inject(SystemState);
  protected readonly magSpan = MAG_SPAN;
  /** 滑块位置只在面板创建时取一次：Dock 尺寸取整后写回，旋钮不该跟着一格一格跳。 */
  protected readonly size = signal((this.system.dockSize() - SIZE_MIN) / SIZE_SPAN);
  protected readonly positionLabel = computed(() => this.i18n.t(POSITION_LABELS[this.system.dockPosition()]));
  protected readonly minimizeLabel = computed(() => this.i18n.t(MINIMIZE_LABELS[this.system.minimizeEffect()]));

  protected resize(fraction: number): void {
    this.size.set(fraction);
    this.system.dockSize.set(Math.round(SIZE_MIN + fraction * SIZE_SPAN));
  }

  /** 拖动放大滑块会顺带把放大打开。 */
  protected magnify(fraction: number): void {
    this.system.dockMag.set(1 + fraction * MAG_SPAN);
    this.system.dockMagOn.set(true);
  }

  protected pickPosition(anchor: Element): void {
    this.pick(anchor, POSITION_LABELS, this.system.dockPosition);
  }

  protected pickMinimizeEffect(anchor: Element): void {
    this.pick(anchor, MINIMIZE_LABELS, this.system.minimizeEffect);
  }

  /** 两个下拉都是真的菜单：选了就写回系统状态（Dock 与最小化动画即时生效），面板里的标签跟着变。 */
  private pick<T extends string>(
    anchor: Element,
    labelKeys: Readonly<Record<T, string>>,
    current: { (): T; set(value: T): void }
  ): void {
    this.popover.menuUnder(
      anchor,
      (Object.keys(labelKeys) as T[]).map(id => ({
        id,
        label: this.i18n.t(labelKeys[id]),
        checked: current() === id,
        run: () => current.set(id)
      }))
    );
  }
}
