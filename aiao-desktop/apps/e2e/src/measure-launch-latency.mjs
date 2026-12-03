import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { arch, cpus, platform, release } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { outputRoot, startDesktopServer } from './desktop-server.mjs';
import { createSession } from './harness/session.mjs';
import { network, sampleColdStartup } from './harness/startup-timing.mjs';

async function measureWarm(session) {
  const { page, helpers } = session;
  await session.openDesktop();
  await helpers.restored();
  const calculator = helpers.win('calculator');
  const open = page.locator('#dock .di[data-app="calculator"]');
  const close = async () => {
    await calculator.locator('.tl .c').click();
    await page.locator('.win[data-app="calculator"]').waitFor({ state: 'detached' });
  };
  await open.click();
  await calculator.locator('[data-out]').waitFor();
  await close();
  const durations = [];
  for (let round = 0; round < 30; round++) {
    await open.evaluate(button =>
      button.addEventListener('pointerdown', () => performance.mark('calculator-input'), { once: true })
    );
    await open.click();
    const sample = await page.waitForFunction(() => {
      const display = document.querySelector('.win[data-app="calculator"] [data-out]');
      if (!display?.getBoundingClientRect().width) return false;
      return performance.measure('calculator-open', 'calculator-input').duration;
    });
    durations.push(Math.round(await sample.jsonValue()));
    await sample.dispose();
    await close();
  }
  assert.deepEqual(session.errors, []);
  return durations;
}

const brotli = process.argv.some(arg => arg === '--brotli' || arg === '--brotli=true');
const server = await startDesktopServer({ brotli });
const contentEncoding = brotli ? 'br' : 'identity';
const browser = await chromium.launch({ args: ['--disable-gpu'] });
try {
  if (process.argv.some(arg => arg === '--trace-startup' || arg === '--trace-startup=true')) {
    await sampleColdStartup(browser, server.origin, trace =>
      console.log(
        JSON.stringify({
          browser: browser.version(),
          date: new Date().toISOString(),
          contentEncoding,
          network,
          ...trace
        })
      )
    );
  } else {
    const cold = [];
    for (let round = 0; round < 30; round++) cold.push(await sampleColdStartup(browser, server.origin));
    const session = await createSession({
      browser,
      origin: server.origin,
      distRoot: outputRoot,
      label: 'launch-latency'
    });
    const warm = await measureWarm(session);
    const p95 = values => values.toSorted((a, b) => a - b)[Math.ceil(values.length * 0.95) - 1];
    console.log(
      JSON.stringify({
        product: 'aiao-desktop-web',
        date: new Date().toISOString(),
        browser: browser.version(),
        os: [platform(), release(), arch(), cpus()[0]?.model],
        indexSha256: createHash('sha256')
          .update(await readFile(join(outputRoot, 'index.html')))
          .digest('hex'),
        contentEncoding,
        coldNetwork: network,
        method:
          '30 new contexts with cache disabled, no boot animation, navigationStart to visible Finder contents and Dock. 30 warm Calculator launches on the same desktop, from Dock pointerdown to first observation of visible display. GPU disabled.',
        coldMs: cold,
        warmMs: warm,
        p95Ms: { cold: p95(cold), warm: p95(warm) }
      })
    );
    await session.close();
  }
} finally {
  await browser.close();
  await server.close();
}
