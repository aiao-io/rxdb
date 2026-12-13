import { provideAiaoRx } from '@aiao/rx-angular';
import { provideHttpClient, withFetch } from '@angular/common/http';
import {
  isDevMode,
  provideBrowserGlobalErrorListeners,
  provideZonelessChangeDetection,
  type ApplicationConfig
} from '@angular/core';
import { provideServiceWorker } from '@angular/service-worker';
import { setupAiaoRx } from './rx-config';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZonelessChangeDetection(),
    provideHttpClient(withFetch()),
    provideAiaoRx(setupAiaoRx),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000'
    })
  ]
};
