import { CSP_NONCE, signal } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { isNativeDesktop } from './app/data/desktop-runtime';
import { DESKTOP_MOUNTED, DESKTOP_REVEALED } from './app/desktop-startup';
import { isStandaloneLaunch } from './app/shared/standalone-launch';
import { STARTUP_ERROR, STARTUP_LOGIN, StartupShell } from './startup-shell';

const native = isNativeDesktop(location.href);
document.documentElement.toggleAttribute('data-standalone', !native && isStandaloneLaunch());
const nonce = document.querySelector<HTMLStyleElement>('head > style#boot-splash-style')?.nonce;
const startupHost = document.querySelector('app-startup-shell');
const failed = signal(false);
const revealed = signal(false);
const login = Promise.withResolvers<void>();
const mounted = Promise.withResolvers<void>();

try {
  const startup =
    document.getElementById('boot-splash') ?
      await bootstrapApplication(StartupShell, {
        providers: [
          { provide: STARTUP_ERROR, useValue: failed.asReadonly() },
          { provide: STARTUP_LOGIN, useValue: login.resolve },
          ...(nonce ? [{ provide: CSP_NONCE, useValue: nonce }] : [])
        ]
      })
    : undefined;
  const desktop = await import('./desktop-bootstrap');
  const config = await desktop.prepareDesktop(native, nonce);
  if (startup) {
    config.providers.push(
      { provide: DESKTOP_MOUNTED, useValue: mounted.resolve },
      { provide: DESKTOP_REVEALED, useValue: revealed.asReadonly() }
    );
  }
  await desktop.mountDesktop(config);
  if (startup) await Promise.all([login.promise, mounted.promise]);
  startup?.destroy();
  startupHost?.remove();
  document.querySelector('app-root')?.removeAttribute('inert');
  revealed.set(true);
  desktop.startDesktopPrefetch(native);
} catch (error) {
  failed.set(true);
  if (native) window.dispatchEvent(new Event('aiao-native-startup-failed'));
  console.error(error);
}
