import { Component, computed, inject, signal } from '@angular/core';
import { useShelfI18n } from '../../i18n/shelf-catalog';
import { appDisplayName } from '../../services/desktop-app-name';
import { DesktopMenus } from '../../services/desktop-menus';
import { DesktopWindow } from '../../services/desktop-window';
import { Icon } from '../../shared/icon';
import { TrafficLights } from '../../shared/traffic-lights';
import { ShelfCatalogView } from './shelf-catalog-view';
import { SHELF_APPS, type ShelfAppId } from './shelf-data';
import { ShelfFile } from './shelf-file';

function shelfAppOf(win: DesktopWindow): ShelfAppId {
  const id = SHELF_APPS.find(app => app === win.appId);
  if (!id) throw new Error(`${win.appId} 不是媒体书架应用`);
  return id;
}

@Component({
  selector: 'app-shelf',
  imports: [Icon, TrafficLights, ShelfFile, ShelfCatalogView],
  host: { style: 'display: contents' },
  template: `
    <div class="tb" data-drag>
      <div class="title">{{ name() }}</div>
      <div class="tbz"><app-traffic-lights /></div>
      <div class="grow"></div>
      <div class="tbz">
        <div class="sfield" data-nodrag style="width: 160px">
          <span><svg appIcon="g-search"></svg></span>
          <input
            #search
            [attr.aria-label]="i18n.t('apps.shelf.search')"
            [placeholder]="i18n.t('apps.shelf.search')"
            [value]="query()"
            (input)="query.set(search.value)"
            type="search"
          />
        </div>
      </div>
    </div>
    <div class="scroll" style="flex: 1; min-height: 0; padding: 18px 22px 28px; background: var(--win)">
      <h2 style="margin: 0 0 3px; font-size: 24px; font-weight: 700; letter-spacing: -0.025em">{{ name() }}</h2>
      @if (shelf !== 'appstore') {
        <app-shelf-file [reader]="shelf" />
      }
      <app-shelf-catalog [app]="shelf" [query]="query()" />
    </div>
  `
})
export class ShelfApp {
  private readonly win = inject(DesktopWindow);
  protected readonly shelf = shelfAppOf(this.win);
  protected readonly i18n = useShelfI18n();
  protected readonly query = signal('');
  protected readonly name = computed(() => appDisplayName(this.i18n, this.win.app));

  constructor() {
    const menus = inject(DesktopMenus);
    this.win.setMenus(computed(() => menus.standard(this.win.appId)));
  }
}
