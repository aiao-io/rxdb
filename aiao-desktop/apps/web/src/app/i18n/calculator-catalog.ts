import { featureCatalog } from './feature-catalog';

export const CALCULATOR_EN = {
  'apps.calculator.basic': 'Basic',
  'apps.calculator.clipboardNoNumber': 'Clipboard has no number',
  'apps.calculator.clipboardUnavailable': 'Clipboard unavailable',
  'apps.calculator.copyResult': 'Copy Result',
  'apps.calculator.error': 'Error',
  'apps.calculator.noScientific': 'Scientific mode is not in this build',
  'apps.calculator.scientific': 'Scientific'
} as const;

export const CALCULATOR_ZH = {
  'apps.calculator.basic': '基本',
  'apps.calculator.clipboardNoNumber': '剪贴板中没有数字',
  'apps.calculator.clipboardUnavailable': '剪贴板不可用',
  'apps.calculator.copyResult': '拷贝结果',
  'apps.calculator.error': '错误',
  'apps.calculator.noScientific': '此版本不含科学模式。',
  'apps.calculator.scientific': '科学'
} satisfies Record<keyof typeof CALCULATOR_EN, string>;

export const useCalculatorI18n = featureCatalog(CALCULATOR_EN, CALCULATOR_ZH);
