import { NgOptimizedImage } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  signal,
  untracked,
  viewChild
} from '@angular/core';

import { useSettingsCatalog } from '../../i18n/settings-catalog';
import { DesktopMenus } from '../../services/desktop-menus';
import { DesktopWindow } from '../../services/desktop-window';
import { SystemSettingsStore } from '../../services/system-settings';
import { SystemState } from '../../services/system-state';
import { Icon } from '../../shared/icon';
import { ResizableSidebar } from '../../shared/resizable-sidebar';
import { TrafficLights } from '../../shared/traffic-lights';
import { USER_PROFILE } from '../../shared/user-profile';
import { AccountPane } from './panes/account-pane';
import { AppearancePane } from './panes/appearance-pane';
import { BatteryPane } from './panes/battery-pane';
import { BluetoothPane } from './panes/bluetooth-pane';
import { DisplaysPane } from './panes/displays-pane';
import { DockPane } from './panes/dock-pane';
import { GeneralPane } from './panes/general-pane';
import { LanguageRegionPane } from './panes/language-region-pane';
import { NetworkPane } from './panes/network-pane';
import { NotificationsPane } from './panes/notifications-pane';
import { PrivacyPane } from './panes/privacy-pane';
import { RemoteTargetPane } from './panes/remote-target-pane';
import { SoundPane } from './panes/sound-pane';
import { WallpaperPane } from './panes/wallpaper-pane';
import { WifiPane } from './panes/wifi-pane';
import { controlKey, filterSettingsGroups, findControl, findSection, SETTINGS_GROUPS } from './settings-data';

/** 系统设置：侧栏选分区，右侧按分区换面板。 */
@Component({
  selector: 'app-settings',
  imports: [
    AccountPane,
    AppearancePane,
    BatteryPane,
    BluetoothPane,
    DisplaysPane,
    DockPane,
    GeneralPane,
    Icon,
    LanguageRegionPane,
    NetworkPane,
    NgOptimizedImage,
    NotificationsPane,
    PrivacyPane,
    RemoteTargetPane,
    SoundPane,
    ResizableSidebar,
    TrafficLights,
    WallpaperPane,
    WifiPane
  ],
  host: { style: 'display: contents' },
  templateUrl: './settings.html'
})
export class SettingsApp {
  private readonly win = inject(DesktopWindow);
  private readonly selected = computed(
    () => this.win.restoreOptions()?.section || this.win.options.section || 'appearance'
  );
  private readonly generation = signal(0);
  private readonly body = viewChild.required<ElementRef<HTMLElement>>('body');
  private readonly injector = inject(Injector);

  protected readonly query = signal('');
  /* 分区名与搜索按当前语言解析：语言切换时 computed 自动重算侧栏与筛选结果。 */
  protected readonly i18n = useSettingsCatalog();
  protected readonly visibleGroups = computed(() =>
    filterSettingsGroups(SETTINGS_GROUPS, this.query(), name => this.i18n.t(name))
  );
  protected readonly system = inject(SystemState);
  protected readonly store = inject(SystemSettingsStore);
  protected readonly avatar = USER_PROFILE.avatar;
  protected readonly section = computed(() => findSection(this.selected()));
  /** 面板重绘：编号一变，面板的元素整块重建，只改外观的开关回到初始值。 */
  protected readonly renders = computed(() => [{ id: this.generation() }]);

  constructor() {
    const menus = inject(DesktopMenus);
    this.win.setMenus(computed(() => menus.standard('settings')));

    /* 外观页开着时切换深浅色，页面会重绘（原来监听了主题事件）。 */
    let theme = this.system.theme();
    effect(() => {
      const next = this.system.theme();
      if (next === theme) return;
      theme = next;
      if (untracked(this.section).id === 'appearance') untracked(() => this.refresh());
    });
  }

  protected select(id: string): void {
    this.win.restoreOptions.set({ section: id });
    this.refresh();
  }

  /** 侧栏行是自绘按钮：Enter 与空格都切换分区，空格不滚动侧栏。 */
  protected selectByKey(event: Event, id: string): void {
    event.preventDefault();
    this.select(id);
  }

  /** 面板整块重建；焦点原在面板里的某个控件上时，重建后交给新面板里的同一个控件，键盘操作不会掉回页面开头。 */
  protected refresh(): void {
    const body = this.body().nativeElement;
    const active = body.ownerDocument.activeElement;
    const key = active && body.contains(active) ? controlKey(active) : null;
    this.generation.update(count => count + 1);
    if (key) afterNextRender(() => findControl<HTMLElement>(body, key)?.focus(), { injector: this.injector });
  }
}
