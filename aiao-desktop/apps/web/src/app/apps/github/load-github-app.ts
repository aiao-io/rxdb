import type { AppLoader } from '../../services/desktop-apps';

let stylesheet: Promise<void> | undefined;

function loadStyles(): Promise<void> {
  stylesheet ??= new Promise<void>((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = new URL('github.css', document.baseURI).href;
    link.onload = () => resolve();
    link.onerror = () => {
      link.remove();
      reject(new Error('GitHub Desktop 样式加载失败'));
    };
    document.head.prepend(link);
  }).catch((error: unknown) => {
    stylesheet = undefined;
    throw error;
  });
  return stylesheet;
}

/** 脚本与样式都就绪后才挂载窗口，多个窗口共用同一份样式。 */
export const loadGithubApp: AppLoader = () =>
  Promise.all([import('./github'), loadStyles()]).then(([module]) => module.GithubApp);
