import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { arch, cpus, platform, release } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { outputRoot, startDesktopServer } from './desktop-server.mjs';
import { createSession } from './harness/session.mjs';

async function measure(session) {
  const { page, helpers } = session;
  await session.openDesktop();
  await helpers.restored();
  for (let count = 2; count <= 20; count++) {
    await page.keyboard.press('Meta+n');
    await page.waitForFunction(
      n => document.querySelectorAll('.win[data-app="finder"] .finder-layout').length === n,
      count
    );
  }
  const front = page.locator('.win[data-app="finder"].front');
  const samples = [];
  for (let index = 0; index < 102; index++) {
    const kind = ['move', 'resize', 'switch'][index % 3];
    const direction = Math.floor(index / 3) % 2 ? -1 : 1;
    await front
      .locator(kind === 'resize' ? '.rz-se' : '[data-drag]')
      .first()
      .click({ trial: true });
    const box = await front.boundingBox();
    const startId = await front.getAttribute('id');
    const point =
      kind === 'resize' ?
        await front.locator('.rz-se').boundingBox()
      : await front.locator('[data-drag]').first().boundingBox();
    const x = kind === 'resize' ? point.x + point.width / 2 : point.x + point.width - 16;
    const y = kind === 'resize' ? point.y + point.height / 2 : point.y + 8;
    if (kind !== 'switch') {
      await page.mouse.move(x, y);
      await page.mouse.down();
    }
    await page.evaluate(
      ({ kind, box, startId }) => {
        window.__windowInputMs = null;
        window.__windowInputTarget = null;
        const sample = event => {
          window.__windowInputTarget = event.target;
          const start = event.timeStamp;
          const observe = () => {
            const top = document.querySelector('.win.front');
            const bounds = top.getBoundingClientRect();
            const changed =
              kind === 'switch' ? top.id !== startId
              : kind === 'move' ? Math.abs(bounds.x - box.x) > 4
              : Math.abs(bounds.width - box.width) > 4;
            if (changed) window.__windowInputMs = Math.round(performance.now() - start);
            else requestAnimationFrame(observe);
          };
          requestAnimationFrame(observe);
        };
        document.addEventListener(kind === 'switch' ? 'keydown' : 'pointermove', sample, { capture: true, once: true });
      },
      { kind, box, startId }
    );
    if (kind === 'switch') await page.keyboard.press('Meta+Backquote');
    else await page.mouse.move(x + direction * 12, y + direction * 8);
    const observed = await page
      .waitForFunction(() => window.__windowInputMs !== null, undefined, { timeout: 4000 })
      .catch(async cause => {
        const state = await page.evaluate(() => {
          const windowFrame = document.querySelector('.win.front');
          return {
            target: window.__windowInputTarget?.nodeName,
            front: windowFrame?.id,
            bounds: windowFrame?.getBoundingClientRect().toJSON()
          };
        });
        throw new Error(`Window input did not move: ${JSON.stringify({ index, kind, startId, box, x, y, state })}`, {
          cause
        });
      });
    samples.push({ kind, ms: await page.evaluate(() => window.__windowInputMs) });
    await observed.dispose();
    if (kind !== 'switch') await page.mouse.up();
  }
  assert.deepEqual(session.errors, []);
  return samples;
}

const server = await startDesktopServer();
const installedChrome = process.argv.includes('--channel=chrome');
const defaultGraphics = installedChrome || process.argv.includes('--default-graphics=true');
const browser = await chromium.launch({
  ...(installedChrome && { channel: 'chrome' }),
  args: defaultGraphics ? [] : ['--disable-gpu']
});
try {
  const session = await createSession({ browser, origin: server.origin, distRoot: outputRoot, label: 'window-input' });
  const driver = await browser.newBrowserCDPSession();
  const { gpu } = await driver.send('SystemInfo.getInfo');
  console.error(`Renderer: ${gpu.auxAttributes.glRenderer}`);
  await driver.detach();
  const samples = await measure(session);
  const ordered = samples.map(item => item.ms).toSorted((a, b) => a - b);
  console.log(
    JSON.stringify({
      product: 'aiao-desktop-web',
      date: new Date().toISOString(),
      windows: 20,
      graphics: {
        channel: installedChrome ? 'chrome' : 'bundled',
        defaultGraphics,
        renderer: gpu.auxAttributes.glRenderer,
        compositing: gpu.featureStatus.gpu_compositing,
        rasterization: gpu.featureStatus.rasterization
      },
      browser: browser.version(),
      os: [platform(), release(), arch(), cpus()[0]?.model],
      indexSha256: createHash('sha256')
        .update(await readFile(join(outputRoot, 'index.html')))
        .digest('hex'),
      method:
        '20 Finder windows, pointermove or keydown timestamp to first animation-frame observation of changed geometry or front window. 34 moves, 34 resizes and 34 window switches.',
      samples,
      p95Ms: ordered[Math.ceil(ordered.length * 0.95) - 1]
    })
  );
  await session.close();
} finally {
  await browser.close();
  await server.close();
}
