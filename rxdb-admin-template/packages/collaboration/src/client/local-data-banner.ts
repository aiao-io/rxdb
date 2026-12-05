/**
 * 本机数据（未同步）的常驻横幅（ADMIN-US-237 步骤二）：`/local/…` 的布局在页面出口上方挂它，标识 `local-data-banner`。
 *
 * @remarks
 * 写明这是本机数据（未同步）、只在此设备、不进入工作台，给出「回到工作台」（到站点根）。横幅不能关闭，读屏可读。
 * 约定同 `mountAccount()`：轻量入口导出的一份原生 DOM，三端各一个薄宿主。ADMIN-US-267 下线本机工作台库时连同子树删去。
 */
import { element } from './elements.js';
import { icon } from './icons.js';
import { useTranslation, type Translate } from './translate.js';

/** 挂载横幅的选项。 */
export interface LocalDataBannerOptions {
  /** 应用内跳转（「回到工作台」到站点根）。 */
  readonly navigate: (url: string) => void;
  /** 应用的翻译函数，约定同 `mountCollaboration`。 */
  readonly translate?: Translate;
  /** 订阅应用的语言切换，收到通知后重绘；返回取消订阅函数。 */
  readonly subscribeLanguage?: (listener: () => void) => () => void;
}

/**
 * 挂载本机数据的常驻横幅。
 *
 * @param host - 容器元素（`/local/…` 布局里页面出口的上方）；卸载时清空
 * @param options - 跳转、翻译与语言订阅
 * @returns 卸载函数
 */
export function mountLocalDataBanner(host: HTMLElement, options: LocalDataBannerOptions): () => void {
  useTranslation(options.translate);
  const render = () => {
    const banner = element(
      'div',
      '',
      'alert alert-warning alert-soft text-base-content rounded-none px-4 py-2 text-sm'
    );
    banner.setAttribute('role', 'region');
    banner.dataset['testid'] = 'local-data-banner';
    const text = element('div', '', 'flex min-w-0 flex-1 flex-col');
    const title = element('strong', '本机数据（未同步）');
    title.id = 'local-data-banner-title';
    banner.setAttribute('aria-labelledby', title.id);
    text.append(title, element('span', '这些数据只在此设备上，不会进入工作台，其他成员也看不到。'));
    const back = element('button', '', 'btn btn-sm btn-ghost');
    back.type = 'button';
    back.dataset['testid'] = 'local-data-back';
    back.append(icon('arrow-right'), element('span', '回到工作台'));
    back.addEventListener('click', () => options.navigate('/'));
    banner.append(icon('hard-drive', 'size-4 shrink-0'), text, back);
    host.replaceChildren(banner);
  };
  const unsubscribeLanguage = options.subscribeLanguage?.(render);
  render();
  return () => {
    unsubscribeLanguage?.();
    host.replaceChildren();
  };
}
