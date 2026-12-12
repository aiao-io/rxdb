import type { AppLoader } from '../../services/desktop-apps';

let stylesheet: Promise<void> | undefined;

function loadStyles(): Promise<void> {
  stylesheet ??= new Promise<void>((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = new URL('freeform-vendor.css', document.baseURI).href;
    link.onload = () => resolve();
    link.onerror = () => {
      link.remove();
      reject(new Error('Drawnix 样式加载失败'));
    };
    document.head.prepend(link);
  }).catch((error: unknown) => {
    stylesheet = undefined;
    throw error;
  });
  return stylesheet;
}

/** 脚本与样式都就绪后才挂载窗口，多个窗口共用同一份样式。 */
export const loadFreeformApp: AppLoader = () =>
  Promise.all([import('./freeform'), loadStyles()]).then(([module]) => module.FreeformApp);
