import { featureCatalog } from './feature-catalog';

export const SHELF_EN = {
  'shelf.local': 'Open a local file',
  'shelf.samples': 'Sample catalog',
  'shelf.empty': 'No matching samples',
  'shelf.close': 'Close file',
  'shelf.format': 'Choose a supported file format.',
  'shelf.textLimit': 'Choose a text file under 4 MiB.',
  'shelf.failed': 'Could not read or decode this file. Choose another file.'
};
export const SHELF_ZH = {
  'shelf.local': '打开本机文件',
  'shelf.samples': '样例目录',
  'shelf.empty': '没有匹配的样例',
  'shelf.close': '关闭文件',
  'shelf.format': '请选择支持的文件格式。',
  'shelf.textLimit': '请选择小于 4 MiB 的文本文件。',
  'shelf.failed': '无法读取或解码此文件，请重新选择。'
} satisfies Record<keyof typeof SHELF_EN, string>;
export const useShelfI18n = featureCatalog(SHELF_EN, SHELF_ZH);
