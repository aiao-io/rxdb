import { useI18n } from '@aiao/rxdb-i18n-angular';
import { NgOptimizedImage } from '@angular/common';
import { Component, computed, input, output } from '@angular/core';

import { BUNDLED_APP_VERSION } from '../../services/desktop-apps';
import type { StoreApp } from './app-store-model';

@Component({
  selector: 'app-store-detail',
  imports: [NgOptimizedImage],
  templateUrl: './app-store-detail.html',
  styleUrl: './app-store-detail.scss'
})
export class AppStoreDetail {
  protected readonly i18n = useI18n();
  protected readonly version = computed(() => {
    const app = this.listing().app;
    const version = app.kind === 'web' ? app.web.version : BUNDLED_APP_VERSION;
    return version === 'online' ? this.i18n.t('apps.appstore.onlineVersion') : version;
  });

  readonly listing = input.required<StoreApp & { readonly name: string; readonly summary: string }>();
  readonly openApp = output();
}
