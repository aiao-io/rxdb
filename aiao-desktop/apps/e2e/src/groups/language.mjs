import { expect as playwrightExpect } from 'playwright/test';

import { traced } from '../harness/host-calls.mjs';
import { VIEWPORT } from '../harness/session.mjs';

const expect = playwrightExpect.configure({ timeout: 15_000 });

/** 语言与地区分区：语言列表 + 当前语言标记；返回分区窗口的定位器。 */
const openLanguageRegion = async (win, expect) => {
  await win.locator('[data-sec]').filter({ hasText: 'Language & Region' }).click();
  await expect(win.locator('[data-sttitle]')).toHaveText('Language & Region');
};

/** Launchpad 里搜应用名打开（zh 上下文的 helpers 不能复用，这里按 helpers.launch 同路径复刻）。 */
const launchFromLaunchpad = async (page, name) => {
  await page.locator('#dock .di[data-app="launchpad"]').click();
  await page.waitForFunction(() => document.activeElement?.matches('#lpad:not(.out) [data-lq]'));
  await page.locator('#lpad [data-lq]').fill(name);
  await page.locator('#lpad [data-lq]').press('Enter');
};

async function verifyLocalizedSettings(win, page) {
  const body = win.locator('[data-stbody]');
  for (const [id, title, text] of [
    ['appearance', '外观', ['浅色', '深色', '自动', '强调色', '高亮色', '侧边栏图标大小', '显示滚动条']],
    ['dock', '桌面与程序坞', ['大小', '启用放大', '屏幕上的位置', '最小化时使用', '自动隐藏和显示程序坞']],
    ['displays', '显示器', ['亮度', '自动调节亮度', '原彩显示', '色彩描述文件', '夜览']],
    ['wifi', 'Wi‑Fi', ['已知网络', '已连接 · 1.2 Gbps', '详细信息…', '其他网络']],
    ['bluetooth', '蓝牙', ['我的设备', '已连接 · 92%', '未连接']],
    ['network', '网络', ['雷雳网桥', '未连接', '防火墙']],
    ['remote-targets', '远程目标', ['已保存的目标', '添加目标']],
    ['general', '通用', ['关于本机', '更多信息', '网页版']],
    ['language-region', '语言与地区', ['简体中文']],
    ['wallpaper', '墙纸', ['桌面图片', '蓝色山脊']],
    ['sound', '声音', ['输出与输入', '输出音量', '静音', '提示音', '输出设备']],
    ['battery', '电池', ['电池健康', '正常', '最大容量', '循环计数', '低电量模式', '优化电池充电']],
    ['notifications', '通知', ['专注', '勿扰模式', '显示通知横幅']],
    ['privacy', '隐私与安全性', ['定位服务', '屏幕与系统音频录制', '完全磁盘访问权限', '允许以下来源的应用']]
  ]) {
    await win.locator(`[data-sec="${id}"]`).click();
    await expect(win.locator('[data-sttitle]')).toHaveText(title);
    for (const label of text) await expect(body).toContainText(label);
    await expect(body).not.toContainText('设备信息为模拟数据');
  }

  for (const [section, picker, labels] of [
    ['appearance', 'sidebarIcons', ['小', '中', '大']],
    ['appearance', 'scrollbars', ['自动', '滚动时', '始终']],
    ['dock', 'dockPosition', ['底部', '左侧', '右侧']],
    ['dock', 'minimizeEffect', ['神奇效果', '缩放效果']],
    ['battery', 'lowPowerMode', ['从不', '始终', '仅使用电池时']]
  ]) {
    await win.locator(`[data-sec="${section}"]`).click();
    const button = body.locator(`[data-pick="${picker}"]`);
    await button.click();
    const options = page.getByRole('menuitemcheckbox');
    await expect(options).toHaveText(labels);
    await options.last().click();
    await expect(button).toHaveText(labels.at(-1));
  }

  await win.locator('[data-sec="sound"]').click();
  await expect(body.getByRole('slider', { name: '输出音量' })).toBeVisible();
  const alert = body.locator('[data-pick="alertSound"]');
  await alert.click();
  await page.getByRole('menuitemcheckbox', { name: '吹气', exact: true }).click();
  await expect(alert).toHaveText('吹气');

  await win.getByRole('button', { name: 'Apple 账户' }).click();
  await expect(body).toContainText('登录与安全性');
  await body.getByRole('button', { name: '退出登录…', exact: true }).click();
  await expect(body.locator('[data-account-warning]')).toContainText('永久删除');
  await body.getByRole('button', { name: '取消', exact: true }).click();
  await expect(body.locator('[data-account-warning]')).toHaveCount(0);
}

/**
 * 界面语言（ADESK-US-132）：默认英文、语言与地区即时切换、中文分区搜索、刷新保持、
 * 第二标签页跟随，以及 zh-CN 设备首启中文（独立上下文、全新库）。
 */
export const language = {
  name: 'language',
  context: { colorScheme: 'light' },
  description: '界面语言：默认英文、切换即时生效、刷新保持、跨标签页跟随、zh 设备首启中文',
  keys: [
    'language.englishDefault',
    'language.switchToChinese',
    'language.shellLocalized',
    'language.formatsLocalized',
    'language.appNamesLocalized',
    'language.zhSearchBySection',
    'language.settingsPagesLocalized',
    'language.lazyHelpAndCoding',
    'language.reloadKeepsChinese',
    'language.secondTabFollows',
    'language.zhDeviceFirstBoot'
  ],
  async run(session) {
    const { helpers, page } = session;
    const result = traced('language');

    await session.openDesktop();
    await helpers.closeAll();
    await helpers.launch('Settings');
    const win = helpers.win('settings');
    await expect(win).toBeVisible();
    await expect(win).not.toHaveClass(/opening/);

    /* 默认英文：分区名与标题为英文原文案；语言列表两项、英文标记首选。 */
    await openLanguageRegion(win, expect);
    const langRows = win.locator('[data-language-region] [data-lang]');
    await expect(langRows).toHaveCount(2);
    await expect(win.locator('[data-lang="en"] [data-primary]')).toBeVisible();
    result.englishDefault = true;

    /* 切中文：设置界面即时变中文，html lang 跟随，简体中文标记首选。 */
    await win.locator('[data-lang="zh-Hans"]').click();
    await expect(win.locator('[data-sttitle]')).toHaveText('语言与地区');
    await expect.poll(() => page.evaluate(() => document.documentElement.lang)).toBe('zh-Hans');
    await expect(win.locator('[data-lang="zh-Hans"] [data-primary]')).toBeVisible();
    result.switchToChinese = true;

    /* 外壳走目录（AC8/9）：Apple 菜单与锁屏在 zh 下为中文。 */
    await page.locator('#menubar .mb-item.apple').dispatchEvent('mousedown');
    await expect(page.locator('#layer-menu .pop .mi', { hasText: '关于本机' })).toBeVisible();
    const lockItem = page.locator('#layer-menu .pop .mi', { hasText: '锁定屏幕' });
    await expect(lockItem).toBeVisible();
    await lockItem.click();
    await expect(page.locator('#lock')).toContainText('输入密码');
    /* AC13：锁屏日期按 zh 区域格式（Intl 长格式星期）。 */
    await expect(page.locator('#lock .lk-date')).toContainText('星期');
    await page.locator('#lock').click();
    result.shellLocalized = true;

    /* AC13：菜单栏时钟按 zh 区域格式（Intl 短星期）。 */
    await expect(page.locator('#mb-clock')).toContainText('周');
    result.formatsLocalized = true;

    /* 应用显示名走目录（AC12）：启动台 zh 下显示中文应用名（网格分页，用搜索定位），聚焦搜索按中文名命中。 */
    await page.locator('#dock .di[data-app="launchpad"]').click();
    const lpad = page.locator('#lpad');
    await expect(lpad.locator('[data-app="finder"] .nm')).toHaveText('访达');
    await lpad.locator('[data-lq]').fill('系统设置');
    await expect(lpad.locator('[data-app="settings"] .nm')).toHaveText('系统设置');
    await page.keyboard.press('Escape');
    await expect(lpad).toHaveClass(/out/);
    await helpers.spotlight('访达');
    await expect(page.locator('#spot')).toContainText('访达');
    await page.keyboard.press('Escape');
    result.appNamesLocalized = true;

    /* 中文分区搜索：搜「网络」命中 Network 分区，空态文案也是中文。 */
    const search = win.getByRole('textbox', { name: '搜索设置', exact: true });
    await search.fill('网络');
    await expect(win.locator('[data-sec]')).toHaveCount(1);
    await expect(win.locator('[data-sec]').first()).toContainText('网络');
    await search.fill('missing');
    await expect(win.locator('[data-settings-empty]')).toHaveText('没有匹配的设置');
    await search.fill('');
    result.zhSearchBySection = true;

    await verifyLocalizedSettings(win, page);
    result.settingsPagesLocalized = true;

    /* 刷新保持中文（devicePreferredLocale 落库）。 */
    await session.reloadDesktop();
    await helpers.launch('Settings');
    const reloadedWin = helpers.win('settings');
    await expect(reloadedWin).toBeVisible();
    await expect(reloadedWin.locator('[data-sec]').filter({ hasText: '语言与地区' })).toHaveCount(1);
    result.reloadKeepsChinese = true;

    /* AC13：FaceTime 通话记录在 zh 下为中文相对时间（种子记录含今天两条）。 */
    await helpers.closeAll();
    await helpers.launch('FaceTime');
    const facetimeWin = helpers.win('facetime');
    await expect(facetimeWin).toBeVisible();
    await expect(facetimeWin).toContainText('今天');
    await expect(facetimeWin.getByRole('button', { name: '新建模拟通话', exact: true })).toBeVisible();
    await expect(facetimeWin.getByRole('button', { name: '开始模拟通话', exact: true })).toBeVisible();
    await page.getByRole('menubar').getByRole('menuitem', { name: '帮助', exact: true }).click();
    await page.getByRole('menuitem', { name: '桌面帮助', exact: true }).click();
    const help = page.getByRole('dialog', { name: '桌面帮助' });
    const filter = help.getByRole('searchbox', { name: '搜索帮助' });
    await filter.fill('剪贴板');
    await expect(help.getByRole('heading', { level: 3 })).toHaveText(['权限']);
    await filter.press('Escape');
    await expect(help).toBeHidden();
    await helpers.launch('cladue');
    const coding = helpers.win('coding').locator('app-remote-coding');
    await expect(coding).toContainText('可能产生费用');
    await expect(coding).toHaveCSS('background-color', 'rgb(255, 255, 255)');
    /* AC8：开始卡片只保留环境选择与连接，不再有内联管理入口。 */
    await expect(coding).toContainText('选择运行环境');
    await expect(coding).not.toContainText('管理远程目标');
    /* 左下角齿轮打开设置弹窗：工作区（本地 / 远程项目）、模型分区与退出应用；关闭后回到会话视图。 */
    await coding.getByRole('button', { name: '设置' }).click();
    const settingsDialog = coding.getByRole('dialog', { name: '设置' });
    await expect(settingsDialog).toBeVisible();
    await expect(settingsDialog).toContainText('工作区');
    await expect(settingsDialog).toContainText('模型');
    await expect(settingsDialog).toContainText('连接网关后可以选择模型与思考强度');
    await expect(settingsDialog).toContainText('退出应用');
    await settingsDialog.getByRole('button', { name: '关闭设置' }).click();
    await expect(settingsDialog).toBeHidden();
    await expect(coding.getByRole('button', { name: '设置' })).toBeFocused();
    result.lazyHelpAndCoding = true;
    await helpers.closeAll();

    /* 第二标签页跟随（同一上下文、同一库，经 AiaoRxTabsGateway 同步）。 */
    const second = await session.openDesktopPage();
    await second.helpers.closeAll();
    await second.helpers.launch('Settings');
    const secondWin = second.helpers.win('settings');
    await expect(secondWin).toBeVisible();
    await expect(secondWin.locator('[data-sec]').filter({ hasText: '语言与地区' })).toHaveCount(1);
    await second.page.close();
    result.secondTabFollows = true;

    /* zh-CN 设备首启中文：独立上下文（全新库、navigator.language=zh-CN），页面错误同样收集。 */
    const zhContext = await session.browser.newContext({
      viewport: VIEWPORT,
      locale: 'zh-CN',
      serviceWorkers: 'block'
    });
    try {
      await zhContext.route(
        url => url.origin !== session.origin,
        route => route.abort()
      );
      const zhPage = session.observePage(await zhContext.newPage());
      await zhPage.goto(`${session.origin}/?boot=0`, { waitUntil: 'load' });
      await zhPage.locator('.win[data-app="finder"]').waitFor();
      await launchFromLaunchpad(zhPage, 'Settings');
      const zhWin = zhPage.locator('.win[data-app="settings"]');
      await zhWin.waitFor();
      await expect(zhWin.locator('[data-sec]').filter({ hasText: '语言与地区' })).toHaveCount(1);
      await zhWin.locator('[data-sec]').filter({ hasText: '语言与地区' }).click();
      await expect(zhWin.locator('[data-sttitle]')).toHaveText('语言与地区');
      await expect(zhWin.locator('[data-language-region] [data-lang="zh-Hans"] [data-primary]')).toBeVisible();
      await launchFromLaunchpad(zhPage, '照片');
      const photos = zhPage.locator('.win[data-app="photos"]');
      await expect(photos.locator('[data-pv="Library"]')).toContainText('图库');
      await expect(photos.locator('[data-pv="Recently Deleted"]')).toContainText('最近删除');
      result.zhDeviceFirstBoot = true;
    } finally {
      await zhContext.close();
    }

    await helpers.closeAll();
    return { language: result };
  }
};
