import { adminMessages } from '@aiao/rxdb-admin';
import { I18n, resolveUiLocale, type MessageCatalog } from '@aiao/rxdb-i18n';
import { modelEnMessages, modelMessages } from '@aiao/rxdb-model';
import { collaborationEnMessages, collaborationZhMessages } from '@rxdb-admin-template/collaboration/messages';
import { appConfig, type AppConfig } from '../app-config';
import { domainEnMessages, domainModelEnMessages, domainModelZhMessages, domainZhMessages } from './domain-messages';
import { pageEnMessages, pageZhMessages } from './page-messages';

const applicationMessages = [
  {
    locale: 'zh-Hans',
    messages: {
      ...collaborationZhMessages,
      ...pageZhMessages,
      ...domainZhMessages,
      'app.loading': '加载中',
      'app.loadFailed': '加载失败',
      'app.searchLoadFailed': '搜索页初始化失败，请刷新重试'
    }
  },
  {
    locale: 'en',
    messages: {
      ...collaborationEnMessages,
      ...pageEnMessages,
      ...domainEnMessages,
      'app.loading': 'Loading',
      'app.loadFailed': 'Loading failed',
      'app.searchLoadFailed': 'Search could not be initialized. Please refresh and try again.'
    }
  }
];

const extensionMessages: MessageCatalog[] = [
  {
    locale: 'zh-Hans',
    namespace: 'rxdb-admin',
    messages: {
      'workbench.search.label': '全文搜索每页条数',
      'workbench.search.hint': '搜索页每次加载的结果数，修改后立即生效',
      'workbench.search.section': '全文搜索',
      'workbench.presence.label': '显示在线成员',
      'workbench.presence.hint': '顶栏同步按钮旁显示在线成员与人数，关闭后不显示',
      'workbench.presence.section': '顶栏',
      'workbench.sync.label': '显示同步按钮',
      'workbench.sync.hint': '顶栏的推送与拉取按钮，关闭后从「我的修改」页与分支菜单同步',
      'workbench.bell.label': '显示通知铃铛',
      'workbench.bell.hint': '顶栏的通知铃铛（变更请求的动态通知），关闭后不显示'
    }
  },
  {
    locale: 'en',
    namespace: 'rxdb-admin',
    messages: {
      'workbench.search.label': 'Results per page',
      'workbench.search.hint': 'Number of results loaded at a time. Changes apply immediately.',
      'workbench.search.section': 'Full-text search',
      'workbench.presence.label': 'Show online members',
      'workbench.presence.hint': 'Show online members and the count next to the sync button in the header.',
      'workbench.presence.section': 'Header',
      'workbench.sync.label': 'Show sync button',
      'workbench.sync.hint': 'The push/pull button in the header. When off, sync from My changes or the branch menu.',
      'workbench.bell.label': 'Show notification bell',
      'workbench.bell.hint': 'The notification bell in the header (change request notifications).'
    }
  }
];

/** 创建共享的静态运行时；语言由外壳偏好持久化，保持业务库可在连接前恢复。 */
export function createWorkbenchI18n(
  config: AppConfig = appConfig,
  deviceLocale: string | undefined = globalThis.navigator?.language
): I18n {
  const catalogs: MessageCatalog[] = applicationMessages.map(({ locale, messages }) => {
    const identity = config.locales?.[locale] ?? config;
    return {
      locale,
      namespace: 'workbench',
      messages: {
        ...messages,
        'app.title': identity.title,
        'app.description': identity.description,
        'app.brandTitle': identity.brandTitle
      }
    };
  });
  return new I18n({
    namespace: 'workbench',
    defaultLocale: 'zh-Hans',
    deviceLocale: resolveUiLocale(deviceLocale),
    catalogs: [
      ...adminMessages,
      ...extensionMessages,
      ...modelMessages,
      { locale: 'en', namespace: 'rxdb-model', messages: modelEnMessages },
      { locale: 'zh-Hans', namespace: 'rxdb-model', messages: domainModelZhMessages },
      { locale: 'en', namespace: 'rxdb-model', messages: domainModelEnMessages },
      ...catalogs
    ]
  });
}

/** 让 HTML 说明随共享运行时更新；标题和 lang 由外壳统一管理。 */
export function bindWorkbenchDescription(runtime: I18n, document: Document): () => void {
  const description = document.querySelector('meta[name="description"]');
  const originalContent = description?.getAttribute('content');
  const subscription = runtime.changes$.subscribe(() => {
    description?.setAttribute('content', runtime.t('app.description'));
  });
  return () => {
    subscription.unsubscribe();
    if (originalContent == null) description?.removeAttribute('content');
    else description?.setAttribute('content', originalContent);
  };
}
