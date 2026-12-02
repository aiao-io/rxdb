import { bootstrapApplication } from '@angular/platform-browser';
import { App } from './app/app';
import { desktopAppConfig } from './app/app.config';
import { isNativeDesktop } from './app/data/desktop-runtime';
import { destroyDesktopI18n, shouldAwaitZhCatalog, warmDesktopZhCatalog } from './app/i18n/desktop-i18n';

/* zh 目录 chunk 的取回在模块求值时就开始（独立异步块，不进 initial 预算）；只有 zh 系设备需要在
   bootstrap 前等它、保证首屏即中文（ADESK-US-132 AC6/AC10），其他设备并行下载、不阻塞启动。 */
if (shouldAwaitZhCatalog(navigator.language)) {
  await warmDesktopZhCatalog();
}

try {
  const native = isNativeDesktop(location.href) ?
    (await import('./app/data/desktop-tauri-workspace')).createTauriDesktopBackend()
  : undefined;
  const appRef = await bootstrapApplication(App, desktopAppConfig(native));
  appRef.onDestroy(destroyDesktopI18n);
} catch (error) {
  console.error(error);
}
