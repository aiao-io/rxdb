import { expect } from 'playwright/test';

import { readLaunchpadEntries } from '../harness/apps.mjs';

const TOOLBARS = [
  '[data-drag]:not(app-resizable-sidebar, .sbar)',
  '[role="toolbar"]',
  '.mail-toolbar',
  '.msg-hd',
  '.msg-sidebar-header',
  '.nt-fmt',
  '.mu-bar',
  '.toolbar',
  '.sf-top',
  '.store-toolbar',
  '.tl'
].join(',');

function clippedControls(window) {
  return window.evaluate((frame, toolbars) => {
    const bounds = frame.getBoundingClientRect();
    return [...frame.querySelectorAll('button, input, select, [role="button"]')].flatMap(control => {
      if (!control.closest(toolbars)) return [];
      if (control.closest('.te-tools')) return [];
      const box = control.getBoundingClientRect();
      const style = getComputedStyle(control);
      if (!box.width || !box.height || style.visibility === 'hidden' || style.clipPath === 'inset(50%)') return [];
      let left = Math.max(0, bounds.left);
      let right = Math.min(document.documentElement.clientWidth, bounds.right);
      for (let parent = control.parentElement; parent !== frame; parent = parent.parentElement) {
        if (!['hidden', 'clip', 'auto', 'scroll'].includes(getComputedStyle(parent).overflowX)) continue;
        const clip = parent.getBoundingClientRect();
        left = Math.max(left, clip.left);
        right = Math.min(right, clip.right);
      }
      const label =
        control.getAttribute('aria-label') ||
        control.title ||
        control.placeholder ||
        control.textContent.trim() ||
        control.className;
      if (box.left < left - 1 || box.right > right + 1) return [label];
      const hit = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      if (
        control.type !== 'range' &&
        style.pointerEvents !== 'none' &&
        !control.matches(':disabled') &&
        !control.closest('[inert]') &&
        !control.contains(hit)
      )
        return [`${label} (blocked by ${hit?.className || hit?.localName})`];
      return [];
    });
  }, TOOLBARS);
}

export const mobileToolbars = {
  name: 'mobile-toolbars',
  description: '逐个检查应用在 320px 视口的工具栏，验收 390px 视口的紧凑操作',
  context: { viewport: { width: 320, height: 760 }, hasTouch: true, reducedMotion: 'reduce' },
  standins: ['aiao-code', 'game'],
  keys: [
    'mobileToolbars.clipped',
    'mobileToolbars.finderViews',
    'mobileToolbars.safariActions',
    'mobileToolbars.calendarMenu',
    'mobileToolbars.mailSearch',
    'mobileToolbars.texteditScroll'
  ],
  async run(session) {
    const { page, helpers } = session;
    const { win, closeAll } = helpers;
    const launchpadButton = page.locator('#dock .di[data-app="launchpad"]');
    const launchpad = page.locator('#lpad:not(.out)');
    await session.openDesktop();
    await launchpadButton.tap();
    await expect(launchpad.locator('[data-lq]')).toBeFocused();
    const entries = await readLaunchpadEntries(page);
    expect(entries.length).toBeGreaterThan(30);
    await page.keyboard.press('Escape');
    const clipped = [];
    for (const { id, name } of entries) {
      await closeAll();
      if (id === 'about') {
        await page.locator('#menubar .mb-item.apple').tap();
        await page.getByRole('menuitem', { name: 'About This Mac' }).tap();
      } else {
        await launchpadButton.tap();
        await launchpad.locator('[data-lq]').fill(name);
        await launchpad.locator(`.app[data-app="${id}"]`).tap();
      }
      const frame = win(id);
      await expect(frame.locator('.tl .c').first()).toBeVisible({ timeout: 15_000 });
      await expect(frame).not.toHaveClass(/\bopening\b/);
      const controls = await clippedControls(frame);
      if (controls.length) clipped.push(`${id}: ${controls.join(', ')}`);
    }
    if (clipped.length) console.error(`窄屏工具栏：${clipped.join('；')}`);
    else console.error(`已逐个检查 ${entries.length} 个应用窗口的窄屏工具栏`);
    await closeAll();
    await page.setViewportSize({ width: 390, height: 844 });
    await page.locator('#dock .di[data-app="finder"]').tap();
    const finder = win('finder');
    const select = finder.getByRole('combobox', { name: 'View', exact: true });
    await expect(finder.locator('.fx-tb')).toBeVisible();
    await expect(select).toBeVisible();
    await expect(finder.locator('.fx-view-buttons')).toBeHidden();
    for (const [mode, content] of [
      ['list', '.fv-list'],
      ['column', '.fv-col'],
      ['gallery', '.fv-gal'],
      ['icon', '.fv-icon']
    ]) {
      await select.selectOption(mode);
      await expect(finder.locator(content).first()).toBeVisible();
    }
    expect(await clippedControls(finder)).toEqual([]);
    await finder.getByRole('button', { name: 'More', exact: true }).tap();
    await page.getByRole('menuitem', { name: 'Show Sidebar' }).tap();
    await expect(finder.locator('[data-fsb]')).toBeVisible();
    await finder.locator('[data-q]').tap();
    await expect(finder.locator('[data-q]')).toBeFocused();
    expect(await clippedControls(finder)).toEqual([]);

    await closeAll();
    await page.locator('#dock .di[data-app="safari"]').tap();
    const safari = win('safari');
    const address = safari.getByRole('combobox', { name: 'Search or enter website name' });
    const actions = safari.getByRole('button', { name: 'More', exact: true });
    await expect(address).toBeVisible();
    expect(await clippedControls(safari)).toEqual([]);
    const [addressBox, moreBox] = await Promise.all([address.boundingBox(), actions.boundingBox()]);
    expect(Math.abs(addressBox.y + addressBox.height / 2 - moreBox.y - moreBox.height / 2)).toBeLessThan(2);
    await safari.getByRole('button', { name: 'New Tab' }).tap();
    await expect(safari.locator('.sf-tab')).toHaveCount(2);
    await actions.tap();
    await expect(page.getByRole('menuitem', { name: 'Share', exact: true })).toBeVisible();
    await page.getByRole('menuitem', { name: 'Show Tab Overview' }).tap();
    await expect(page.locator('app-safari-overview')).toBeVisible();
    await page.locator('app-safari-overview [data-ovi="0"]').tap();
    await safari.locator('.sf-tab .x').last().tap();
    await expect(safari.locator('.sf-tab')).toHaveCount(0);

    await closeAll();
    await helpers.launch('Calendar');
    const calendar = win('calendar');
    await calendar.getByRole('button', { name: 'More actions' }).tap();
    await page.getByRole('menuitem', { name: 'View', exact: true }).tap();
    await page.getByRole('menuitemcheckbox', { name: 'Week', exact: true }).tap();
    await expect(calendar.locator('[data-dows] > div')).toHaveCount(8);

    await closeAll();
    await helpers.launch('Mail');
    const mail = win('mail');
    const mailHeader = mail.locator('.mail-header');
    const mailMore = mail.getByRole('button', { name: 'More actions', exact: true });
    await expect(mailMore).toBeVisible();
    await expect(mail).not.toHaveClass(/\bopening\b/);
    const mailHeaderHeight = await mailHeader.evaluate(node => node.offsetHeight);
    await mail.getByRole('button', { name: 'Search mail' }).tap();
    await expect(mail.getByRole('textbox', { name: 'Search mail' })).toBeFocused();
    await expect(mailMore).toBeHidden();
    expect(await mailHeader.evaluate(node => node.offsetHeight)).toBe(mailHeaderHeight);
    expect(await clippedControls(mail)).toEqual([]);
    await mail.getByRole('button', { name: 'Close Search' }).tap();
    await expect(mail.getByRole('button', { name: 'Search mail' })).toBeFocused();
    await expect(mailMore).toBeVisible();

    await closeAll();
    await helpers.launch('TextEdit');
    const textedit = win('textedit');
    const toolbar = textedit.getByRole('toolbar', { name: 'Text formatting' });
    const listStyle = toolbar.getByRole('combobox', { name: 'List style' });
    const next = toolbar.getByRole('button', { name: 'Scroll formatting controls right' });
    const previous = toolbar.getByRole('button', { name: 'Scroll formatting controls left' });
    const scroller = toolbar.locator('.te-tools');
    await next.tap();
    await expect.poll(() => scroller.evaluate(node => node.scrollLeft)).toBeGreaterThan(0);
    await next.tap();
    await expect(listStyle).toBeInViewport({ ratio: 0.9 });
    await previous.tap();
    await previous.tap();
    await expect(scroller).toHaveJSProperty('scrollLeft', 0);

    return {
      mobileToolbars: {
        clipped,
        finderViews: true,
        safariActions: true,
        calendarMenu: true,
        mailSearch: true,
        texteditScroll: true
      }
    };
  }
};
