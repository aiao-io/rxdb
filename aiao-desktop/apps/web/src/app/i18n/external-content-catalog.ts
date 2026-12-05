import {
  EXTERNAL_CONTENT,
  EXTERNAL_CONTENT_NOTICE,
  EXTERNAL_TRIGGERS,
  LINK_ONLY_HOSTS,
  SAFARI_ENTERED_SITES,
  type ExternalContentLocale
} from '../shared/external-content';
import { featureCatalog } from './feature-catalog';

export const EXTERNAL_CONTENT_EN = {
  'shell.help.externalContent.externalContentTitle': 'Where this desktop gets its content',
  'shell.help.externalContent.externalHosts': 'Online services',
  'shell.help.externalContent.linkSources': 'External links and credits',
  'shell.help.externalContent.linkSourcesNote':
    'Your browser opens these links when you choose them. Credits appear as text.',
  'shell.help.externalContent.localSources': 'Local content',
  'shell.help.externalContent.localSourcesNote':
    'Wallpapers and the built-in books are packaged with the desktop. Stocks uses bundled demo market data. Notes, reminders and mail drafts you create are stored on this device.',
  'shell.help.externalContent.sends': 'Sends',
  'shell.help.externalContent.sitesOpenInSafari': 'Sites you open in Safari',
  'shell.help.externalContent.usedBy': 'Used by',
  'shell.help.externalContent.appSeparator': ', ',
  'shell.help.externalContent.when': 'When'
} as const;

export const EXTERNAL_CONTENT_ZH = {
  'shell.help.externalContent.externalContentTitle': '此桌面的内容来源',
  'shell.help.externalContent.externalHosts': '在线服务',
  'shell.help.externalContent.linkSources': '外部链接与署名',
  'shell.help.externalContent.linkSourcesNote': '点按链接时，浏览器会打开对应网站。署名以纯文本显示。',
  'shell.help.externalContent.localSources': '本地内容',
  'shell.help.externalContent.localSourcesNote':
    '墙纸和内置图书随桌面发布。股市行情使用内置演示数据。你创建的备忘录、提醒事项和邮件草稿保存在此设备上。',
  'shell.help.externalContent.sends': '发送',
  'shell.help.externalContent.sitesOpenInSafari': '你在 Safari 中打开的站点',
  'shell.help.externalContent.usedBy': '使用方',
  'shell.help.externalContent.appSeparator': '、',
  'shell.help.externalContent.when': '何时'
} satisfies Record<keyof typeof EXTERNAL_CONTENT_EN, string>;

export const externalSourceKey = (source: string, field: string | number) =>
  `shell.help.externalContent.sources.${source}.${field}`;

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

export const useExternalContentI18n = featureCatalog(
  { ...EXTERNAL_CONTENT_EN, ...externalContentMessages('en') },
  { ...EXTERNAL_CONTENT_ZH, ...externalContentMessages('zh') }
);
