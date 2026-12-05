import AxeBuilder from '@axe-core/playwright';
import { expect as playwrightExpect } from 'playwright/test';

import { brief, pressUntil } from '../harness/a11y.mjs';
import { traced } from '../harness/host-calls.mjs';

const expect = playwrightExpect.configure({ timeout: 15_000 });

async function expectTabsFit(monitor) {
  const tabs = monitor.locator('[data-amon-tab]');
  await expect(tabs).toHaveCount(6);
  await expect
    .poll(() =>
      tabs.evaluateAll(buttons =>
        buttons.every(button => {
          const bounds = button.getBoundingClientRect();
          const range = document.createRange();
          range.selectNodeContents(button);
          const label = range.getBoundingClientRect();
          return label.left >= bounds.left && label.right <= bounds.right;
        })
      )
    )
    .toBe(true);
}

async function verifyCompactLayout(session, monitor) {
  const { page, helpers } = session;
  await helpers.spotlight('dark mode');
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#spot')).toHaveCount(0);

  const resizeHandle = monitor.locator('[data-rz="e"]');
  await resizeHandle.click({ trial: true });
  const edge = await resizeHandle.boundingBox();
  const x = edge.x + edge.width / 2;
  const y = edge.y + edge.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 350, y, { steps: 6 });
  await page.mouse.up();
  await expect(monitor).toHaveCSS('width', '560px');
  await expectTabsFit(monitor);
  const toolbar = monitor.locator('.monitor-toolbar');
  expect(await toolbar.evaluate(element => element.scrollWidth)).toBeLessThanOrEqual(
    await toolbar.evaluate(element => element.clientWidth)
  );
  const network = monitor.getByRole('button', { name: 'Network', exact: true });
  await network.click();
  await expect(network).toHaveAttribute('aria-pressed', 'true');
  await expect(monitor.getByRole('table', { name: 'Network usage' })).toBeVisible();
  const axe = await new AxeBuilder({ page }).include('.win[data-app="activity"]').analyze();
  expect(axe.violations.map(item => item.id)).toEqual([]);
  await monitor.screenshot({ path: '/tmp/aiao-runtime-activity-dark-ui.png' });

  await helpers.spotlight('dark mode');
  await page.keyboard.press('Enter');
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
}

export async function checkActivityAccessibility(session) {
  const { page, helpers } = session;
  await helpers.closeAll();
  await helpers.launch('Calculator');
  await helpers.win('calculator').waitFor();
  await helpers.launch('Activity Monitor');
  const monitor = helpers.win('activity');
  await expect(monitor.getByRole('table', { name: 'Running desktop windows' })).toBeVisible();
  const axe = await new AxeBuilder({ page }).include('.win[data-app="activity"]').analyze();
  const show = await pressUntil(page, focus => focus.name === 'Show Calculator');
  expect(show.found, show.stops.map(brief).join(' → ')).toBe(true);
  await page.keyboard.press('Enter');
  await expect(helpers.win('calculator')).toHaveClass(/front/);
  await helpers.launch('Activity Monitor');
  await expect(monitor).toHaveClass(/front/);
  await expect(monitor.getByRole('button', { name: 'Close Calculator', exact: true })).toBeVisible();
  const close = await pressUntil(page, focus => focus.name === 'Close Calculator');
  expect(close.found, close.stops.map(brief).join(' → ')).toBe(true);
  await page.keyboard.press('Enter');
  /* 结束确认（macOS 语义）：确认后才关窗口。 */
  await page.locator('[data-aclose-confirm]').click();
  await expect(helpers.win('calculator')).toHaveCount(0);
  const result = { keyboardControls: true, noViolations: axe.violations };
  await helpers.closeAll();
  return result;
}

export const runtimeActivity = {
  name: 'runtime-activity',
  description: '真实运行窗口、装载失败与重试、最小化还原、关闭草稿协商和键盘无障碍',
  standins: ['aiao-code'],
  keys: [
    'runtimeActivity.realWindows',
    'runtimeActivity.hiddenWindowCanBeShown',
    'runtimeActivity.closeKeepsDraftNegotiation',
    'runtimeActivity.loadingAndFailureAreReal',
    'runtimeActivity.retryUpdatesStatus',
    'runtimeActivity.closeRemovesRow',
    'runtimeActivity.reopenHasCurrentState',
    'runtimeActivity.keyboardControls',
    'runtimeActivity.noViolations'
  ],
  async run(session) {
    const { page, helpers, aiaoCode } = session;
    const { win, launch } = helpers;
    await session.openDesktop();
    await helpers.closeAll();
    const result = traced('runtime-activity');
    const monitor = win('activity');
    const row = app => monitor.locator(`[data-activity-app="${app}"]`);
    await launch('Calculator');
    await expect(win('calculator')).toBeVisible();
    await launch('Activity Monitor');
    await expect(monitor.getByRole('table')).toBeVisible();
    const actual = await page.locator('.win:not(.closing)').evaluateAll(windows => windows.map(w => w.id).sort());
    const listed = await monitor
      .locator('[data-activity-id]')
      .evaluateAll(rows => rows.map(r => r.dataset.activityId).sort());
    expect(listed).toEqual(actual);
    await expect(monitor.locator('[data-activity-scope]')).toContainText('usage are not available');
    expect(await monitor.locator('[data-cpuring], [data-graph]').count()).toBe(0);

    await expectTabsFit(monitor);
    const search = monitor.getByRole('searchbox', { name: 'Search processes' });
    await search.fill('  calcuLATOR  ');
    await expect(monitor.locator('[data-activity-id]')).toHaveCount(1);
    await expect(row('calculator')).toBeVisible();
    await search.fill('no-such-window');
    await expect(monitor.getByText('No matching windows')).toBeVisible();
    await expect(row('calculator')).toHaveCount(0);
    await search.clear();
    await monitor.getByRole('button', { name: 'Memory', exact: true }).click();
    await expect(monitor.getByRole('table', { name: 'Memory usage' })).toBeVisible();
    await expect(monitor.locator('[data-activity-metric-note]')).toHaveText('Resident memory estimate.');
    await monitor.getByRole('button', { name: 'Windows', exact: true }).click();
    result.realWindows = true;

    await row('calculator').getByRole('button', { name: 'Show Calculator' }).click();
    await expect(win('calculator')).toHaveClass(/front/);
    await win('calculator').locator('.tl .m').click();
    await launch('Activity Monitor');
    await expect(row('calculator')).toContainText('Minimized');
    await row('calculator').getByRole('button', { name: 'Show Calculator' }).click();
    await expect(win('calculator')).toHaveClass(/front/);
    await expect(win('calculator')).toBeVisible();
    result.hiddenWindowCanBeShown = true;

    await launch('TextEdit');
    const text = win('textedit').locator('[data-te-doc]');
    await text.fill('Keep this unsaved draft 从监视器关闭');
    await launch('Activity Monitor');
    await row('textedit')
      .getByRole('button', { name: /^Close / })
      .click();
    /* 活动监视器的结束确认先出现（macOS 语义），确认后才进入应用自己的未保存协商。 */
    await page.locator('[data-aclose-confirm]').click();
    const prompt = page.getByRole('alertdialog', { name: 'Save changes before closing?' });
    await expect(prompt).toBeVisible();
    await prompt.getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(prompt).toHaveCount(0);
    await expect(text).toHaveText('Keep this unsaved draft 从监视器关闭');
    await launch('Activity Monitor');
    await expect(row('textedit')).toHaveCount(1);
    result.closeKeepsDraftNegotiation = true;
    await row('textedit')
      .getByRole('button', { name: /^Close / })
      .click();
    await page.locator('[data-aclose-confirm]').click();
    await prompt.getByRole('button', { name: 'Don’t Save', exact: true }).click();
    await launch('Activity Monitor');
    await expect(row('textedit')).toHaveCount(0);
    result.closeRemovesRow = true;

    aiaoCode.mode = 'hold';
    await launch('Aiao Code');
    await expect(win('vscode').locator('[data-webapp-state="loading"]')).toBeVisible();
    await launch('Activity Monitor');
    await expect(row('vscode')).toContainText('Loading');
    await row('vscode').getByRole('button', { name: 'Close Aiao Code' }).click();
    await page.locator('[data-aclose-confirm]').click();
    await expect(row('vscode')).toHaveCount(0);
    aiaoCode.mode = 'fail';
    await launch('Aiao Code');
    await expect(win('vscode').locator('[data-webapp-state="failed"]')).toBeVisible();
    await launch('Activity Monitor');
    await expect(row('vscode')).toContainText('Failed');
    await expect(row('vscode').getByRole('alert')).not.toBeEmpty();
    result.loadingAndFailureAreReal = true;
    aiaoCode.mode = 'standard';
    await row('vscode').getByRole('button', { name: 'Show Aiao Code' }).click();
    await win('vscode').getByRole('button', { name: 'Try Again' }).click();
    await expect(win('vscode').locator('[data-webapp-state="ready"]')).toBeVisible();
    await launch('Activity Monitor');
    await expect(row('vscode')).toContainText('Ready');
    await expect(row('vscode').getByRole('alert')).toHaveCount(0);
    result.retryUpdatesStatus = true;
    await monitor.locator('.tl .c').click();
    await expect(monitor).toHaveCount(0);
    await launch('Activity Monitor');
    await expect(row('vscode')).toContainText('Ready');
    result.reopenHasCurrentState = true;
    await expect(monitor).not.toHaveClass(/opening/);
    await monitor.screenshot({ path: '/tmp/aiao-runtime-activity-ui.png' });
    await verifyCompactLayout(session, monitor);
    Object.assign(result, await checkActivityAccessibility(session));
    return { runtimeActivity: result };
  }
};
