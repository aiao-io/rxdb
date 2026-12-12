import { showsIconAsset } from '../harness/apps.mjs';
import { passes } from '../harness/helpers.mjs';

/** 桌面外壳（ADESK-US-101）：结构、菜单栏、窗口最小化与还原、启动台、聚焦搜索与通知中心。 */
export const shell = {
  name: 'shell',
  description: '桌面外壳：结构、Finder 导航、计算器、菜单栏、最小化与还原、启动台、聚焦搜索、通知中心、备忘录',
  keys: [
    'shell.stage',
    'shell.menubar',
    'shell.dock',
    'shell.wheelZoomBlocked',
    'shell.pinchZoomBlocked',
    'shell.wheelScrollAllowed',
    'shell.noRuntimeGlobals',
    'shell.noInlineScripts',
    'shell.noDevtools',
    'shell.fileBackedIcons',
    'finderNavigates',
    'calculatorWorks',
    'appleMenu',
    'appMenu',
    'minimized',
    'dockKeepsHeightWhenMinimized',
    'restored',
    'launchpadOpens',
    'launchpadCloses',
    'spotlightFinds',
    'notificationsOpen',
    'notificationsClose',
    'notesWorks'
  ],
  async run(session) {
    const { page } = session;
    const { win, closeAll, shows, appears, disappears, spotlight } = session.helpers;
    await session.openDesktop();

    const shellState = await page.evaluate(() => {
      const stage = document.querySelector('#stage');
      const scroll = ctrlKey =>
        stage?.dispatchEvent(new WheelEvent('wheel', { ctrlKey, bubbles: true, cancelable: true }));
      return {
        stage: Boolean(stage),
        menubar: Boolean(document.querySelector('#menubar')),
        dock: document.querySelectorAll('#dock .di').length === 16,
        wheelZoomBlocked: scroll(true) === false,
        pinchZoomBlocked: getComputedStyle(document.documentElement).touchAction === 'pan-x pan-y',
        wheelScrollAllowed: scroll(false) === true,
        /* 运行时已全部变成 Angular 组件：不再有全局入口，也不再往页面注入脚本。 */
        noRuntimeGlobals: ['WM', 'APPS', 'Pop', 'SYS', 'Bus', '__aiaoRuntimeBridge', '__aiaoTerminalBridge'].every(
          name => !(name in window)
        ),
        /* 唯一的行内脚本是开机闪屏的解析期摘除（?boot=0 / #noboot），其余脚本都必须带 src。 */
        noInlineScripts: [...document.scripts].every(
          script => script.src !== '' || script.textContent.includes('boot-splash')
        ),
        noDevtools: !('__AIAO_RXDB_DEVTOOLS__' in window)
      };
    });

    const calendar = page.locator('#dock [data-app="calendar"] .art');
    shellState.fileBackedIcons =
      (await page.locator('app-icon-sprite').count()) === 0 &&
      (await showsIconAsset(page.locator('#dock [data-app="finder"] .art svg'), 'app-finder.webp')) &&
      (await showsIconAsset(page.locator('#dock [data-app="vscode"] .art svg'), 'app-aiao-code.webp', 256)) &&
      (await showsIconAsset(page.locator('#menubar .mb-item.apple svg'), 'g-apple.svg')) &&
      (await showsIconAsset(calendar.locator('svg'), 'app-calendar.webp')) &&
      (await calendar.locator('.calendar-date').evaluate(node => {
        const today = new Date();
        const weekday = today.toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase();
        return node.getAttribute('data-date') === `${weekday} ${today.getDate()}`;
      }));

    /* Finder：双击文件夹进入，标题与路径栏跟着变。 */
    await win('finder').locator('.fitem[data-name="Documents"]').dblclick();
    await page.waitForTimeout(150);
    const finderNavigates = (await win('finder').locator('[data-title]').textContent())?.trim() === 'Documents';

    await closeAll();
    await page.locator('#dock .di[data-app="calculator"]').click();
    await win('calculator').waitFor();
    for (const key of ['ac', 'n1', 'n2', 'add', 'n3', 'eq'])
      await win('calculator').locator(`.ck[data-k="${key}"]`).click();
    await page.waitForTimeout(80);
    const calculatorWorks = (await win('calculator').locator('.calc-out').textContent())?.replace(/\s/g, '') === '15';

    /* 菜单栏：Apple 菜单与前台应用菜单。 */
    await page.locator('#menubar .mb-item.apple').dispatchEvent('mousedown');
    const appleMenu = await shows(page.locator('#layer-menu .pop .mi', { hasText: 'About This Mac' }));
    await page.keyboard.press('Escape');
    const appMenu = (await page.locator('#menubar .mb-item.app').textContent())?.trim() === 'Calculator';

    /* 最小化进 Dock，再从 Dock 还原（等动画结束的状态，不靠固定延时：慢引擎上动画更久）。 */
    const readDockPadding = () =>
      page.locator('#dock').evaluate(node => node.clientHeight - node.querySelector('.di').clientHeight);
    const dockPadding = await readDockPadding();
    const windowId = await win('calculator').getAttribute('id');
    await win('calculator').locator('.tl .m').click();
    const minimized = await passes(
      page.waitForFunction(
        () => document.querySelector('.win[data-app="calculator"]:not(.closing)')?.style.visibility === 'hidden',
        undefined,
        { timeout: 5_000 }
      )
    );
    const dockKeepsHeightWhenMinimized = minimized && (await readDockPadding()) === dockPadding;
    await page.locator(`#dock .di[data-win="${windowId}"]`).click();
    const restored = await passes(
      page.waitForFunction(
        () => {
          const node = document.querySelector('.win[data-app="calculator"]:not(.closing)');
          return node instanceof HTMLElement && node.style.visibility === '' && !node.classList.contains('mini');
        },
        undefined,
        { timeout: 5_000 }
      )
    );

    await closeAll();
    await page.locator('#dock .di[data-app="launchpad"]').click();
    await page.waitForSelector('#lpad');
    const launchpadOpens = (await page.locator('#lpad').count()) === 1;
    await page.keyboard.press('Escape');
    await page.waitForTimeout(650);
    const launchpadCloses = (await page.locator('#lpad').count()) === 0;

    await spotlight('calc');
    const spotlightFinds = await shows(page.locator('#spot .r.on', { hasText: 'Calculator' }));
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    await page.locator('#menubar #mb-clock').dispatchEvent('mousedown');
    await page.waitForTimeout(500);
    const notificationsOpen = await shows(page.locator('#nc .wgt').first());
    await page.locator('#menubar #mb-clock').dispatchEvent('mousedown');
    const notificationsClose = await disappears(page.locator('#nc'), 5_000);

    await closeAll();
    await page.locator('#dock .di[data-app="notes"]').click();
    await win('notes').waitFor();
    /* 应用按需加载：窗口外框先出现，组件随后才渲染出来，等输入框出现而不是数一次。 */
    const notesWorks = await appears(win('notes').locator('input').first(), 10_000);

    return {
      shell: shellState,
      finderNavigates,
      calculatorWorks,
      appleMenu,
      appMenu,
      minimized,
      dockKeepsHeightWhenMinimized,
      restored,
      launchpadOpens,
      launchpadCloses,
      spotlightFinds,
      notificationsOpen,
      notificationsClose,
      notesWorks
    };
  }
};
