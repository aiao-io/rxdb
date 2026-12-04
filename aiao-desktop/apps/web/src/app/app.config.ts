import { provideRxDB } from '@aiao/rxdb-angular';
import { provideI18n } from '@aiao/rxdb-i18n-angular';
import { PlatformLocation } from '@angular/common';
import { ApplicationConfig, inject, isDevMode, provideBrowserGlobalErrorListeners } from '@angular/core';

import { provideServiceWorker } from '@angular/service-worker';

import { getDesktopDatabase, type BrowserSqliteStartup, type DesktopNativeBackend } from './data/desktop-database';
import { tolerantStorage } from './data/desktop-erase';
import { getDesktopI18n } from './i18n/desktop-i18n';
import { WebUpdate } from './services/web-update';

export function desktopAppConfig(
  native?: DesktopNativeBackend,
  browserSqlite?: BrowserSqliteStartup
): ApplicationConfig {
  const database = () =>
    getDesktopDatabase(inject(PlatformLocation).getBaseHrefFromDOM(), {
      native,
      browserSqlite,
      selectionStorage: native?.selectionStorage ?? tolerantStorage(() => localStorage)
    });
  return {
    providers: [
      provideBrowserGlobalErrorListeners(),
      provideServiceWorker('ngsw-worker.js', {
        enabled: !native && !isDevMode(),
        registrationStrategy: 'registerWhenStable:30000'
      }),
      WebUpdate,
      provideRxDB(database),
      provideI18n(() => getDesktopI18n(database()))
    ]
  };
}
