import { Component, computed, inject } from '@angular/core';
import { useAboutI18n } from '../../i18n/about-catalog';
import { SystemState } from '../../services/system-state';
import { WindowManager } from '../../services/window-manager';
import { DESKTOP_NAME, desktopEdition, operatingSystemOf } from '../../shared/desktop-info';
import { TrafficLights } from '../../shared/traffic-lights';
import { WALLPAPERS, wallpaperThumb } from '../../shared/wallpaper-catalog';

@Component({
  selector: 'app-about',
  imports: [TrafficLights],
  styleUrl: './about.scss',
  template: `
    <div class="tb about-titlebar" data-drag><app-traffic-lights [closeOnly]="true" /></div>
    <div class="about-scroll">
      <div class="about-overview">
        <div class="computer" aria-hidden="true">
          <div class="screen" [style.background-image]="wallpaper()"></div>
        </div>
        <h1>{{ name }}</h1>
        <p class="edition">{{ i18n.t(edition) }}</p>
        <dl class="selectable">
          @if (operatingSystem) {
            <dt>{{ i18n.t('apps.about.operatingSystem') }}</dt>
            <dd>{{ operatingSystem }}</dd>
          }
          <dt>{{ i18n.t('apps.about.logicalProcessors') }}</dt>
          <dd>{{ processors }}</dd>
          <dt>{{ i18n.t('apps.about.display') }}</dt>
          <dd>{{ i18n.t('apps.about.displaySize', display) }}</dd>
        </dl>
        <button
          class="btn more-info"
          (click)="wm.open('settings', { section: 'general' })"
          data-more
          tabindex="0"
          type="button"
        >
          {{ i18n.t('apps.about.moreInfo') }}
        </button>
      </div>
    </div>
  `
})
export class AboutApp {
  private readonly system = inject(SystemState);
  protected readonly wm = inject(WindowManager);
  protected readonly i18n = useAboutI18n();
  protected readonly name = DESKTOP_NAME;
  protected readonly edition = desktopEdition(location.href);
  protected readonly operatingSystem = operatingSystemOf(
    navigator.userAgent,
    navigator.platform,
    navigator.maxTouchPoints
  );
  protected readonly processors = navigator.hardwareConcurrency;
  protected readonly display = { width: screen.width, height: screen.height };
  protected readonly wallpaper = computed(() => `url("${wallpaperThumb(WALLPAPERS[this.system.wallpaper()])}")`);
}
