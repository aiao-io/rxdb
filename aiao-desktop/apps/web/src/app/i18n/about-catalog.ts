import { featureCatalog } from './feature-catalog';

export const ABOUT_EN = {
  'apps.about.allRightsReserved': 'All rights reserved.',
  'apps.about.chip': 'Chip',
  'apps.about.display': 'Display',
  'apps.about.externalContent': 'External Content',
  'apps.about.externalContentTitle': 'Where this desktop gets its content',
  'apps.about.linksOnly': 'Links only',
  'apps.about.linksOnlyNote':
    'These addresses appear as links or plain text. Nothing is requested unless you click, and then your browser opens them in a new tab.',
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
  'apps.about.when': 'When'
} as const;

export const ABOUT_ZH = {
  'apps.about.allRightsReserved': '保留所有权利。',
  'apps.about.chip': '芯片',
  'apps.about.display': '显示器',
  'apps.about.externalContent': '外部内容',
  'apps.about.externalContentTitle': '此桌面的内容来源',
  'apps.about.linksOnly': '仅链接',
  'apps.about.linksOnlyNote':
    '这些地址以链接或纯文本形式显示。除非你点按，否则不会请求任何内容；点按后，你的浏览器会在新标签页中打开它们。',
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
  'apps.about.when': '何时'
} satisfies Record<keyof typeof ABOUT_EN, string>;

export const useAboutI18n = featureCatalog(ABOUT_EN, ABOUT_ZH);
