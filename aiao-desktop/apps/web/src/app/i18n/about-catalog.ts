import { featureCatalog } from './feature-catalog';

export const ABOUT_EN = {
  'apps.about.display': 'Display',
  'apps.about.displaySize': '{width} × {height} CSS px',
  'apps.about.installedEdition': 'Installed edition',
  'apps.about.logicalProcessors': 'Logical processors',
  'apps.about.moreInfo': 'More Info…',
  'apps.about.operatingSystem': 'Operating system',
  'apps.about.webEdition': 'Web edition'
} as const;

export const ABOUT_ZH = {
  'apps.about.display': '显示器',
  'apps.about.displaySize': '{width} × {height} CSS 像素',
  'apps.about.installedEdition': '安装版',
  'apps.about.logicalProcessors': '逻辑处理器',
  'apps.about.moreInfo': '更多信息…',
  'apps.about.operatingSystem': '操作系统',
  'apps.about.webEdition': '网页版'
} satisfies Record<keyof typeof ABOUT_EN, string>;

export const useAboutI18n = featureCatalog(ABOUT_EN, ABOUT_ZH);
