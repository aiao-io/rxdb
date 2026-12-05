import {
  EXTERNAL_CONTENT,
  EXTERNAL_CONTENT_NOTICE,
  EXTERNAL_TRIGGERS,
  LINK_ONLY_HOSTS,
  SAFARI_ENTERED_SITES,
  type ExternalContentLocale
} from '../shared/external-content';
import { featureCatalog } from './feature-catalog';

export const ABOUT_EN = {
  'apps.about.allRightsReserved': 'All rights reserved.',
  'apps.about.chip': 'Chip',
  'apps.about.display': 'Display',
  'apps.about.externalContent': 'External Content',
  'apps.about.externalContentTitle': 'Where this desktop gets its content',
  'apps.about.externalHosts': 'Online services',
  'apps.about.linkSources': 'External links and credits',
  'apps.about.linkSourcesNote': 'Your browser opens these links when you choose them. Credits appear as text.',
  'apps.about.localSources': 'Local content',
  'apps.about.localSourcesNote':
    'Wallpapers and the built-in books are packaged with the desktop. Stocks uses bundled demo market data. Notes, reminders and mail drafts you create are stored on this device.',
  'apps.about.memory': 'Memory',
  'apps.about.modelLine': '16‑inch, 2026',
  'apps.about.moreInfo': 'More Info…',
  'apps.about.oneHtmlFile': 'one HTML file',
  'apps.about.renderedBy': 'Rendered by',
  'apps.about.sends': 'Sends',
  'apps.about.serialNumber': 'Serial number',
  'apps.about.sitesOpenInSafari': 'Sites you open in Safari',
  'apps.about.startupDisk': 'Startup disk',
  'apps.about.systemReport': 'System Report…',
  'apps.about.trademark': '™ and © 2026 Apple Inc.',
  'apps.about.usedBy': 'Used by',
  'apps.about.appSeparator': ', ',
  'apps.about.when': 'When'
} as const;

export const ABOUT_ZH = {
  'apps.about.allRightsReserved': '保留所有权利。',
  'apps.about.chip': '芯片',
  'apps.about.display': '显示器',
  'apps.about.externalContent': '外部内容',
  'apps.about.externalContentTitle': '此桌面的内容来源',
  'apps.about.externalHosts': '在线服务',
  'apps.about.linkSources': '外部链接与署名',
  'apps.about.linkSourcesNote': '点按链接时，浏览器会打开对应网站。署名以纯文本显示。',
  'apps.about.localSources': '本地内容',
  'apps.about.localSourcesNote':
    '墙纸和内置图书随桌面发布。股市行情使用内置演示数据。你创建的备忘录、提醒事项和邮件草稿保存在此设备上。',
  'apps.about.memory': '内存',
  'apps.about.modelLine': '16 英寸，2026 年',
  'apps.about.moreInfo': '更多信息…',
  'apps.about.oneHtmlFile': '一个 HTML 文件',
  'apps.about.renderedBy': '渲染方式',
  'apps.about.sends': '发送',
  'apps.about.serialNumber': '序列号',
  'apps.about.sitesOpenInSafari': '你在 Safari 中打开的站点',
  'apps.about.startupDisk': '启动磁盘',
  'apps.about.systemReport': '系统报告…',
  'apps.about.trademark': '™ 和 © 2026 Apple Inc.',
  'apps.about.usedBy': '使用方',
  'apps.about.appSeparator': '、',
  'apps.about.when': '何时'
} satisfies Record<keyof typeof ABOUT_EN, string>;

export const externalSourceKey = (source: string, field: string | number) => `apps.about.sources.${source}.${field}`;

function externalContentMessages(locale: ExternalContentLocale) {
  return Object.fromEntries<string>([
    ...EXTERNAL_CONTENT_NOTICE.map((note, index) => [externalSourceKey('notice', index), note[locale]] as const),
    ...Object.entries(EXTERNAL_TRIGGERS).flatMap(
      ([trigger, copy]) =>
        [
          [externalSourceKey(trigger, 'label'), copy.label[locale]],
          [externalSourceKey(trigger, 'meaning'), copy.meaning[locale]]
        ] as const
    ),
    ...EXTERNAL_CONTENT.flatMap(
      ({ host, purpose, sends, when }) =>
        [
          [externalSourceKey(host, 'purpose'), purpose[locale]],
          [externalSourceKey(host, 'sends'), sends[locale]],
          [externalSourceKey(host, 'when'), when[locale]]
        ] as const
    ),
    [externalSourceKey('safari', 'sites'), SAFARI_ENTERED_SITES[locale]],
    ...LINK_ONLY_HOSTS.map(({ host, reason }) => [externalSourceKey(host, 'reason'), reason[locale]] as const)
  ]);
}

export const useAboutI18n = featureCatalog(
  { ...ABOUT_EN, ...externalContentMessages('en') },
  { ...ABOUT_ZH, ...externalContentMessages('zh') }
);
