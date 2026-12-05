import { expect } from 'playwright/test';

function measureOutput(out) {
  return out.evaluate(node => {
    const bounds = node.getBoundingClientRect();
    const { paddingLeft, paddingRight } = getComputedStyle(node);
    const left = bounds.left + Number.parseFloat(paddingLeft);
    const right = bounds.right - Number.parseFloat(paddingRight);
    const range = document.createRange();
    range.selectNodeContents(document.createTreeWalker(node, NodeFilter.SHOW_TEXT).nextNode());
    const text = range.getBoundingClientRect();
    return {
      availableWidth: right - left,
      textHeight: text.height,
      fits: range.getClientRects().length === 1 && text.left >= left - 1 && Math.abs(text.right - right) <= 1
    };
  });
}

async function checkDisplayFit(page, win, out) {
  await page.keyboard.press('Escape');
  await expect(out).toHaveText('0');
  const initial = await measureOutput(out);

  await page.keyboard.type('12345678901234.5');
  await win.locator('[data-k="neg"]').click();
  await expect(out).toHaveText('-12,345,678,901,234.5');
  await expect.poll(() => measureOutput(out)).toMatchObject({ fits: true });
  const long = await measureOutput(out);
  expect(long.textHeight).toBeLessThan(initial.textHeight);

  const edge = await win.locator('[data-rz="e"]').boundingBox();
  const x = edge.x + edge.width / 2;
  const y = edge.y + edge.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 60, y, { steps: 6 });
  await page.mouse.up();
  await expect.poll(async () => (await measureOutput(out)).availableWidth).toBeLessThan(long.availableWidth - 10);
  await expect.poll(() => measureOutput(out)).toMatchObject({ fits: true });
  const narrow = await measureOutput(out);
  expect(narrow.textHeight).toBeLessThan(long.textHeight);

  await page.keyboard.press('Escape');
  await expect(out).toHaveText('0');
  await expect(out.locator('.calc-value')).toHaveCSS('scale', '1');
  await expect.poll(() => measureOutput(out)).toMatchObject({ fits: true });
  expect((await measureOutput(out)).textHeight).toBeGreaterThan(narrow.textHeight);
}

export const calculatorInput = {
  name: 'calculator-input',
  description: '计算器原生按键、键盘等号、除零恢复、百分比与数字缩放',
  keys: [
    'calculatorInput.keyboardButton',
    'calculatorInput.percent',
    'calculatorInput.recover',
    'calculatorInput.displayFit'
  ],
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
    await checkDisplayFit(page, win, out);
    return { calculatorInput: { keyboardButton: true, percent: true, recover: true, displayFit: true } };
  }
};
