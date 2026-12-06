import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

import { showsIconAsset } from '../harness/apps.mjs';
import { componentScripts } from '../harness/chunks.mjs';
import { readUserData, userDataIntact, writeUserData } from '../harness/user-data.mjs';

async function updatedBuild(distRoot) {
  const root = await mkdtemp(join(tmpdir(), 'aiao-desktop-pwa-'));
  const index = (await readFile(join(distRoot, 'index.html'), 'utf8')).replace(
    '</head>',
    '<meta name="pwa-test-version" content="updated" /></head>'
  );
  const config = JSON.parse(await readFile(join(distRoot, 'ngsw.json'), 'utf8'));
  config.hashTable['/index.html'] = createHash('sha1').update(index).digest('hex');
  for (const name of await readdir(distRoot)) {
    if (name === 'index.html' || name === 'ngsw.json') continue;
    await symlink(join(distRoot, name), join(root, name));
  }
  await writeFile(join(root, 'index.html'), index);
  await writeFile(join(root, 'ngsw.json'), JSON.stringify(config));
  return root;
}

async function waitForWorker(page) {
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, undefined, { timeout: 60_000 });
  return page.evaluate(async () => {
    const registration = await navigator.serviceWorker.ready;
    return new URL(registration.active.scriptURL).pathname === '/ngsw-worker.js';
  });
}

async function cachedPaths(page) {
  return page.evaluate(async () => {
    const names = await caches.keys();
    const requests = await Promise.all(names.map(async name => (await caches.open(name)).keys()));
    return requests.flat().map(request => new URL(request.url).pathname);
  });
}

async function waitForInstalledCache(page, urls) {
  const deadline = performance.now() + 20_000;
  for (;;) {
    const paths = new Set(await cachedPaths(page));
    const missing = urls.filter(url => !paths.has(url));
    if (missing.length === 0) return paths;
    if (performance.now() >= deadline) {
      throw new Error(`安装信号未让产品缓存桌面离线资源：缺 ${missing.length} 项（${missing.slice(0, 5).join(', ')}）`);
    }
    await delay(250);
  }
}

function calculatorPath(distRoot) {
  const modules = [...componentScripts(distRoot)].filter(([, names]) => names.includes('app-calculator'));
  assert.equal(modules.length, 1, '正式产物应只有一个计算器组件脚本');
  return `/${modules[0][0]}`;
}

async function pausePrefetchModule(page, distRoot) {
  for (const name of await readdir(distRoot)) {
    if (!name.startsWith('chunk-') || !name.endsWith('.js')) continue;
    if (!(await readFile(join(distRoot, name), 'utf8')).includes(' as startNgswPrefetch}')) continue;
    const { promise, resolve } = Promise.withResolvers();
    page.once('close', resolve);
    await page.route(
      `**/${name}`,
      async route => {
        await promise;
        await route.continue();
      },
      { times: 1 }
    );
    return { name, resume: resolve };
  }
  throw new Error('缺少独立的 PWA 后台预取模块');
}

function hasLargeResource(paths) {
  return paths.some(path => path.startsWith('/vendor/') || path.startsWith('/assets/'));
}

async function assertRestartContrast(restart, appearance) {
  const { color, backgroundColor, opaque, ratio } = await restart.evaluate(button => {
    const { color, backgroundColor } = getComputedStyle(button);
    const context = new OffscreenCanvas(2, 1).getContext('2d');
    context.fillStyle = color;
    context.fillRect(0, 0, 1, 1);
    context.fillStyle = backgroundColor;
    context.fillRect(1, 0, 1, 1);
    const ink = context.getImageData(0, 0, 1, 1).data;
    const fill = context.getImageData(1, 0, 1, 1).data;
    const linearize = channel => {
      const value = channel / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    };
    const luminance = ([red, green, blue]) =>
      linearize(red) * 0.2126 + linearize(green) * 0.7152 + linearize(blue) * 0.0722;
    const inkLight = luminance(ink);
    const fillLight = luminance(fill);
    return {
      color,
      backgroundColor,
      opaque: ink[3] === 255 && fill[3] === 255,
      ratio: (Math.max(inkLight, fillLight) + 0.05) / (Math.min(inkLight, fillLight) + 0.05)
    };
  });
  assert.ok(
    opaque && ratio >= 4.5,
    `${appearance}下重启按钮的文字 ${color} 与底色 ${backgroundColor} 须不透明且对比度至少为 4.5:1`
  );
}

/** 正式构建上的 PWA 验收（ADESK-US-009）：真实 Service Worker、断网与同源版本切换。 */
export const pwa = {
  name: 'pwa',
  engines: ['chromium'],
  description: 'PWA：安装条件、离线启动与本地数据、按需缓存大资源、版本更新不打断当前桌面',
  // 完整 Chromium 会拒绝在隐身上下文安装 PWA。
  persistentContext: true,
  context: { serviceWorkers: 'allow' },
  keys: [
    'pwa.manifest',
    'pwa.installable',
    'pwa.workerControlsDesktop',
    'pwa.desktopPrecached',
    'pwa.browserKeepsAppsLazy',
    'pwa.installedDesktopPrecached',
    'pwa.wallpapersLazy',
    'pwa.wallpapersOffline',
    'pwa.noWallpaperNetwork',
    'pwa.largeResourcesLazy',
    'pwa.lazyResourceOffline',
    'pwa.offlineReload',
    'pwa.offlineIcons',
    'pwa.accountAvatarOffline',
    'pwa.offlineFirstAppLaunch',
    'pwa.offlineDataIntact',
    'pwa.offlineIsolation',
    'pwa.onlineRecovery',
    'pwa.updateRestartReadable',
    'pwa.updateWaitsForReload',
    'pwa.updatedAfterReload',
    'pwa.dataSurvivesUpdate'
  ],
  async run(session, server) {
    const { page, context, origin, distRoot, helpers } = session;
    const defaultWallpaperPath = '/wallpapers/ridges.webp';
    const response = await context.request.get(`${origin}/manifest.webmanifest`);
    assert.equal(response.status(), 200, '正式构建缺少 PWA manifest');
    assert.match(response.headers()['content-type'], /application\/manifest\+json/);
    const manifest = await response.json();
    const calcPath = calculatorPath(distRoot);
    const calculatorRequestTypes = [];
    const requests = [];
    const remoteWallpapers = [];
    context.on('request', request => {
      if (new URL(request.url()).hostname === 'images.unsplash.com') remoteWallpapers.push(request.url());
    });
    context.on('request', request => {
      const url = new URL(request.url());
      if (url.origin !== origin) return;
      requests.push(url.pathname);
      if (url.pathname === calcPath) calculatorRequestTypes.push(request.resourceType());
    });
    const prefetch = await pausePrefetchModule(page, distRoot);
    await session.openDesktop();
    const linkedManifest = await page.locator('link[rel="manifest"]').getAttribute('href');
    const icons = await page.evaluate(
      async icons =>
        Promise.all(
          icons.map(async icon => {
            const response = await fetch(icon.src);
            const blob = await response.blob();
            const image = await createImageBitmap(blob);
            const size = `${image.width}x${image.height}`;
            image.close();
            return response.ok && icon.type === 'image/webp' && blob.type === icon.type && size === icon.sizes;
          })
        ),
      manifest.icons
    );
    const result = {
      manifest:
        manifest.name === 'Aiao Desktop' &&
        manifest.display === 'standalone' &&
        manifest.id === '/' &&
        manifest.start_url === '/' &&
        manifest.scope === '/' &&
        linkedManifest === 'manifest.webmanifest' &&
        icons.every(Boolean) &&
        manifest.icons.some(icon => icon.sizes === '192x192') &&
        manifest.icons.some(icon => icon.sizes === '512x512' && icon.purpose === 'maskable'),
      workerControlsDesktop: await waitForWorker(page)
    };
    const cdp = await context.newCDPSession(page);
    const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
    result.installable = installabilityErrors.length === 0;
    assert.deepEqual(installabilityErrors, [], '浏览器判定 PWA 不可安装');
    const config = JSON.parse(await readFile(join(distRoot, 'ngsw.json'), 'utf8'));
    const paths = await cachedPaths(page);
    /* Worker 安装只预取 shell。JS、CSS、图标和 SQLite WASM 属于可按需缓存的 desktop 组。 */
    const shell = config.assetGroups.find(group => group.name === 'shell');
    const desktop = config.assetGroups.find(group => group.name === 'desktop');
    result.desktopPrecached =
      shell.urls.every(url => paths.includes(url)) &&
      desktop.installMode === 'lazy' &&
      desktop.updateMode === 'lazy' &&
      desktop.urls.includes('/sqlite-wasm/wa-sqlite.wasm') &&
      desktop.urls.includes('/sqlite-wasm/wa-sqlite-async.wasm');
    const wallpapers = config.assetGroups.find(group => group.name === 'wallpapers');
    result.wallpapersLazy =
      wallpapers.installMode === 'lazy' &&
      wallpapers.updateMode === 'lazy' &&
      wallpapers.urls.length === 14 &&
      wallpapers.urls.includes(defaultWallpaperPath) &&
      ![...paths, ...requests].some(
        path =>
          path.startsWith('/wallpapers/') && path !== defaultWallpaperPath && path !== '/wallpapers/ridges-thumb.webp'
      );
    /* 壁纸按需缓存（D-24，2026-12-01 用户拍板：离线不是关键功能、不主动预加载）：在线走一遍真实 UI 的
       壁纸切换验证 webp 渲染，离线只验证已用过的当前壁纸还能显示（cache-first），不要求离线首开面板可用。 */
    await helpers.launch('System Settings');
    const settings = helpers.win('settings');
    await settings.locator('[data-sec="wallpaper"]').click();
    const choices = settings.locator('[data-wp]');
    await choices.first().waitFor();
    assert.equal(await choices.count(), 6);
    const keys = await choices.evaluateAll(nodes => nodes.map(node => node.dataset.wp));
    for (const key of keys) {
      await settings.locator(`[data-wp="${key}"]`).click();
      await page.waitForFunction(key => {
        const layer = document.querySelector(`#wall .photo.on[data-full][data-key="${key}"]`);
        return (
          layer && getComputedStyle(layer).opacity === '1' && getComputedStyle(layer).backgroundImage.includes('blob:')
        );
      }, key);
      /* 图层 src 是下载后解码用的 blob 地址（壁纸加载改 fetch+blob 后不再是 webp 路径），
         从解码宽度验证档位：tahoe 有 1600w 中档图且 1x 屏用不上原图，其余壁纸无中档、直接原图。 */
      assert.equal(
        await page.evaluate(async key => {
          const layer = document.querySelector(`#wall .photo.on[data-full][data-key="${key}"]`);
          const image = new Image();
          image.src = getComputedStyle(layer).backgroundImage.slice(5, -2);
          await image.decode();
          return image.naturalWidth;
        }, key),
        key === 'tahoe' ? 1600 : 3200,
        `1x 屏选中 ${key} 应渲染 ${key === 'tahoe' ? '1600w 中档' : '原图'}`
      );
    }
    const viewport = page.viewportSize();
    await cdp.send('Emulation.setDeviceMetricsOverride', { ...viewport, deviceScaleFactor: 2, mobile: false });
    await settings.locator('[data-wp="tahoe"]').click();
    /* 2x 需要 2560 设备像素，超过 1600w 档位：应换原图（3200w）。同 key 的旧中档层要等 800ms 才撤，
       所以只等「最新一层」的解码宽度，旧层的 1600 不会误判。 */
    await page.waitForFunction(async () => {
      const layers = [...document.querySelectorAll('#wall .photo.on[data-full][data-key="tahoe"]')];
      const layer = layers[layers.length - 1];
      if (!layer || getComputedStyle(layer).opacity !== '1') return false;
      const url = getComputedStyle(layer).backgroundImage.slice(5, -2);
      if (!url.includes('blob:')) return false;
      const image = new Image();
      image.src = url;
      await image.decode();
      return image.naturalWidth === 3200;
    });
    await cdp.send('Emulation.clearDeviceMetricsOverride');
    await cdp.detach();
    await settings.locator('[data-wp="night"]').click();
    assert.equal(
      await choices.evaluateAll(async nodes => {
        const decoded = await Promise.all(
          nodes.map(async node => {
            const url = getComputedStyle(node).backgroundImage.slice(5, -2);
            const image = new Image();
            image.src = url;
            await image.decode();
            return image.naturalWidth === 640;
          })
        );
        return decoded.every(Boolean);
      }),
      true,
      '在线切换后壁纸缩略图应完整解码'
    );
    await helpers.closeAll();
    await writeUserData(page, helpers);
    await helpers.closeAll();
    assert.ok(desktop.urls.includes(calcPath), '计算器组件应属于 desktop 缓存组');
    const ordinaryPaths = await cachedPaths(page);
    result.browserKeepsAppsLazy =
      !(await page.evaluate(() => matchMedia('(display-mode: standalone)').matches)) &&
      ![...requests, ...ordinaryPaths].includes(calcPath);
    assert.ok(result.browserKeepsAppsLazy, '普通标签页不应在线请求或缓存尚未打开的计算器');

    /* 后台模块仍在加载时送出安装信号；Worker 和 Cache Storage 不替换，不在线打开计算器。 */
    assert.ok(requests.includes(`/${prefetch.name}`), '后台预取模块已开始下载');
    await page.evaluate(() => window.dispatchEvent(new Event('appinstalled')));
    prefetch.resume();
    const installedPaths = await waitForInstalledCache(page, [...desktop.urls, defaultWallpaperPath]);
    result.installedDesktopPrecached =
      calculatorRequestTypes.includes('fetch') && !calculatorRequestTypes.includes('script');
    assert.ok(result.installedDesktopPrecached, '安装暖缓存应 fetch 计算器脚本，而不是提前执行它');
    result.largeResourcesLazy = !hasLargeResource([...requests, ...ordinaryPaths, ...installedPaths]);

    const lazyResource = config.assetGroups
      .find(group => group.name === 'on-demand')
      .urls.find(url => url.startsWith('/assets/') && url.endsWith('.js'));
    assert.ok(lazyResource, '缺少可验证的按需资源');
    const onlineAsset = await page.evaluate(async url => (await fetch(url)).text(), lazyResource);
    await context.setOffline(true);
    result.lazyResourceOffline = await page.evaluate(
      async ({ url, expected }) => (await (await fetch(url)).text()) === expected,
      { url: lazyResource, expected: onlineAsset }
    );
    const offlineResponse = await page.reload({ waitUntil: 'load' });
    await helpers.restored();
    result.offlineReload = offlineResponse.fromServiceWorker() && (await page.locator('#dock').isVisible());
    /* 离线重载后当前壁纸（在线时用过的）仍应显示：按需缓存组的 cache-first 语义。
       blob 地址是页面内存产物，能解码出原图即证明 webp 本体被 SW 从缓存喂回。 */
    result.wallpapersOffline = await page.evaluate(async () => {
      const layer = document.querySelector('#wall .photo.on[data-full]');
      if (!layer) return false;
      const src = getComputedStyle(layer).backgroundImage.slice(5, -2);
      if (!src.startsWith('blob:')) return false;
      const image = new Image();
      image.src = src;
      await image.decode();
      return image.naturalWidth === 3200;
    });
    result.offlineIcons =
      (await showsIconAsset(page.locator('#dock [data-app="finder"] .art svg'), 'app-finder.webp')) &&
      (await showsIconAsset(page.locator('#menubar .mb-item.apple svg'), 'g-apple.svg'));
    result.offlineIsolation = await page.evaluate(() => crossOriginIsolated && typeof SharedArrayBuffer === 'function');
    await helpers.closeAll();
    const [calculatorResponse] = await Promise.all([
      page.waitForResponse(response => response.url() === `${origin}${calcPath}`),
      page.locator('#dock .di[data-app="calculator"]').click()
    ]);
    const calculator = helpers.win('calculator');
    for (const key of ['ac', 'n1', 'add', 'n2', 'eq']) await calculator.locator(`.ck[data-k="${key}"]`).click();
    result.offlineFirstAppLaunch =
      calculatorResponse.fromServiceWorker() &&
      calculatorResponse.request().resourceType() === 'script' &&
      (await helpers.appears(calculator.locator('.calc-out').filter({ hasText: /^\s*3\s*$/ }), 5_000));
    result.offlineDataIntact = userDataIntact(await readUserData(page, helpers));
    await helpers.launch('System Settings');
    result.accountAvatarOffline = await settings
      .locator('.st-row img')
      .first()
      .evaluate(async image => {
        await image.decode();
        return image.currentSrc === new URL('profile/steve-jobs.webp', document.baseURI).href;
      });
    result.noWallpaperNetwork = remoteWallpapers.length === 0;
    await page.screenshot({ path: '/tmp/aiao-wallpapers-offline.png' });
    await context.setOffline(false);
    result.onlineRecovery = await page.evaluate(
      async () => (await fetch('manifest.webmanifest?ngsw-bypass=true', { cache: 'no-store' })).ok
    );

    const updated = await updatedBuild(distRoot);
    try {
      server.switchTo(updated);
      await page.evaluate(() => {
        window.pwaPageIdentity = 'original';
        window.pwaUpdateReady = false;
        navigator.serviceWorker.addEventListener('message', event => {
          if (event.data.type === 'VERSION_READY') window.pwaUpdateReady = true;
        });
      });
      const probe = await session.openPage();
      await probe.goto(`${origin}/?boot=0`);
      await page.waitForFunction(() => window.pwaUpdateReady, undefined, { timeout: 60_000 });
      await probe.close();
      result.updateWaitsForReload = await page.evaluate(
        () => window.pwaPageIdentity === 'original' && !document.querySelector('meta[name="pwa-test-version"]')
      );
      const restart = page.getByRole('button', { name: 'Restart', exact: true });
      await restart.waitFor();
      await settings.locator('[data-sec="appearance"]').click();
      await settings.locator('[data-appear="light"]').click();
      await assertRestartContrast(restart, '浅色外观');
      await settings.locator('[data-hilite="yellow"]').click();
      await assertRestartContrast(restart, '浅色外观、黄色高亮');
      await settings.locator('[data-hilite="accent"]').click();
      await settings.locator('[data-appear="dark"]').click();
      await assertRestartContrast(restart, '深色外观');
      result.updateRestartReadable = true;
      // 等防抖写回恢复的深色外观，再用横幅按钮重启。
      await page.waitForTimeout(1_000);
      await restart.click();
      await page.locator('meta[name="pwa-test-version"]').waitFor({ state: 'attached' });
      await helpers.restored();
      result.updatedAfterReload =
        (await page.locator('meta[name="pwa-test-version"]').getAttribute('content')) === 'updated';
      result.dataSurvivesUpdate = userDataIntact(await readUserData(page, helpers));
    } finally {
      server.switchTo(distRoot);
      await rm(updated, { recursive: true, force: true });
    }
    return { pwa: result };
  }
};
