import { expect } from 'playwright/test';

export const calculatorInput = {
  name: 'calculator-input',
  description: '计算器原生按键、键盘等号、除零恢复与百分比',
  keys: ['calculatorInput.keyboardButton', 'calculatorInput.percent', 'calculatorInput.recover'],
  async run(session) {
    const { page, helpers } = session;
    await session.openDesktop();
    await helpers.launch('Calculator');
    const win = helpers.win('calculator');
    const out = win.locator('[data-out]');
    const key = name => win.locator(`[data-k="${name}"]`);
    await key('n2').focus();
    await page.keyboard.press('Enter');
    await expect(out).toHaveText('2');
    await key('ac').click();
    await out.click();
    await page.keyboard.type('200+10%');
    await page.keyboard.press('Enter');
    await expect(out).toHaveText('220');
    await page.keyboard.press('Escape');
    await page.keyboard.type('9/0=');
    await expect(out).toHaveText('Error');
    await page.keyboard.type('7*3=');
    await expect(out).toHaveText('21');
    return { calculatorInput: { keyboardButton: true, percent: true, recover: true } };
  }
};
