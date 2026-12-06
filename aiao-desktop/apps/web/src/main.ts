import { CSP_NONCE } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { desktopAppConfig } from './app/app.config';
import { loadFinderApp } from './app/apps/registry';
import { prepareBrowserSqlite } from './app/data/desktop-database';
import { isNativeDesktop } from './app/data/desktop-runtime';
import { prepareBrowserInitialWorkspace } from './app/data/desktop-starter-browser';
import { INITIAL_WORKSPACE_SHA256 } from './app/data/desktop-starter-version';
import { destroyDesktopI18n, shouldAwaitZhCatalog, warmDesktopZhCatalog } from './app/i18n/desktop-i18n';
import { destroyGithubAppI18n } from './app/i18n/github-app-i18n';
import { DESKTOP_LAYOUT_SESSION_ID } from './app/services/browser-session-restore';
import { NATIVE_EXIT_HOST } from './app/services/native-exit';
import { NATIVE_UPDATE_HOST } from './app/services/native-update';

const native = isNativeDesktop(location.href);
// Finder 与连库并行预热，加载失败交由窗口自己的装载流程报告。
void loadFinderApp().catch(() => undefined);
if (!native) {
  document.documentElement.style.touchAction = 'pan-x pan-y';
  window.addEventListener(
    'wheel',
    event => {
      if (event.ctrlKey) event.preventDefault();
    },
    { capture: true, passive: false }
  );
}
const zhCatalog = shouldAwaitZhCatalog(navigator.language) ? warmDesktopZhCatalog() : undefined;

try {
  const tauri = native ? await import('./app/data/desktop-tauri-workspace') : undefined;
  const prepareBrowser = !native && !import.meta.env.DEV;
  const initialWorkspace =
    !prepareBrowser ? undefined : (
      prepareBrowserInitialWorkspace(INITIAL_WORKSPACE_SHA256, document.baseURI).catch((error: unknown) => {
        console.warn('The built-in desktop volume could not be prepared.', error);
      })
    );
  const browserSqlite = prepareBrowser ? prepareBrowserSqlite(document.baseURI) : undefined;
  void browserSqlite?.catch(() => undefined);
  await Promise.all([zhCatalog, initialWorkspace]);
  const config = desktopAppConfig(tauri ? await tauri.prepareTauriDesktopBackend() : undefined, browserSqlite);
  if (tauri) {
    config.providers.push(
      { provide: NATIVE_EXIT_HOST, useValue: tauri.tauriExitHost },
      { provide: NATIVE_UPDATE_HOST, useValue: tauri.tauriUpdateHost },
      // 安装版工作区在宿主中独占持有，进程重开后仍是同一个桌面会话。
      { provide: DESKTOP_LAYOUT_SESSION_ID, useValue: 'native-desktop' }
    );
  }
  // Tauri 为开机样式生成文档级 nonce，Angular 稍后创建的样式表也必须使用同一个值。
  const nonce = document.querySelector<HTMLStyleElement>('head > style#boot-splash-style')?.nonce;
  if (nonce) config.providers.push({ provide: CSP_NONCE, useValue: nonce });
  const appRef = await bootstrapApplication(App, config);
  // 网页版：普通 tab 只暖首屏缓存；安装版（「在应用中打开」/安装事件）再按 ngsw.json 全量预取。
  if (!native && !import.meta.env.DEV) {
    let installed = false;
    const rememberInstall = () => (installed = true);
    window.addEventListener('appinstalled', rememberInstall, { once: true });
    void import('./app/services/ngsw-prefetch')
      .then(({ startNgswPrefetch }) => startNgswPrefetch(installed))
      .catch(console.warn)
      .finally(() => window.removeEventListener('appinstalled', rememberInstall));
  }
  appRef.onDestroy(() => {
    destroyGithubAppI18n();
    destroyDesktopI18n();
  });
} catch (error) {
  if (native) window.dispatchEvent(new Event('aiao-native-startup-failed'));
  console.error(error);
}
