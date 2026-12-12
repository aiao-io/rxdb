import type { I18n } from '@aiao/rxdb-i18n';
import { I18N, useI18n } from '@aiao/rxdb-i18n-angular';
import { inject } from '@angular/core';
import { DESKTOP_I18N_NAMESPACE } from './desktop-i18n';

type Messages = Readonly<Record<string, string>>;

/** 功能目录与懒加载界面同包；首次打开同步就绪，同一运行时重开不重复注册。 */
export function featureCatalog(en: Messages, zh: Messages) {
  const installed = new WeakSet<I18n>();
  return () => {
    const runtime = inject(I18N);
    if (!installed.has(runtime)) {
      for (const [locale, messages] of [
        ['en', en],
        ['zh', zh],
        ['zh-Hans', zh]
      ] as const)
        runtime.registerCatalog({ namespace: DESKTOP_I18N_NAMESPACE, locale, messages });
      installed.add(runtime);
    }
    return useI18n(runtime);
  };
}
