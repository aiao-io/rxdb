import assert from 'node:assert/strict';
import { arch, cpus, platform, release } from 'node:os';
import { chromium } from 'playwright';
import { outputRoot, startDesktopServer } from './desktop-server.mjs';
import { snapshotDesktopArtifact } from './fixtures/desktop-artifact.mjs';
import { createSession } from './harness/session.mjs';
import { network, sampleColdStartup } from './harness/startup-timing.mjs';

const SAMPLE_COUNT = 30;
const COLD_BUDGET_MS = 3000;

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
  for (let round = 0; round < SAMPLE_COUNT; round++) {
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

function p95(samples) {
  assert.equal(samples.length, SAMPLE_COUNT, `Expected ${SAMPLE_COUNT} startup samples`);
  assert(
    samples.every(value => Number.isFinite(value) && value >= 0),
    'Invalid startup sample'
  );
  return samples.toSorted((a, b) => a - b)[Math.ceil(SAMPLE_COUNT * 0.95) - 1];
}

export function launchBudget(cold, warm) {
  const p95Ms = { cold: p95(cold), warm: p95(warm) };
  return { p95Ms, coldBudgetMs: COLD_BUDGET_MS, coldBudgetPassed: p95Ms.cold <= COLD_BUDGET_MS };
}

async function traceStartup(browser, server, contentEncoding) {
  await sampleColdStartup(browser, server.origin, trace =>
    console.log(
      JSON.stringify({ browser: browser.version(), date: new Date().toISOString(), contentEncoding, network, ...trace })
    )
  );
}

async function measureStartup(browser, server, contentEncoding, artifact) {
  const coldMs = [];
  for (let round = 0; round < SAMPLE_COUNT; round++) coldMs.push(await sampleColdStartup(browser, server.origin));
  const session = await createSession({
    browser,
    origin: server.origin,
    distRoot: artifact.root,
    label: 'launch-latency'
  });
  try {
    const warmMs = await measureWarm(session);
    return {
      product: 'aiao-desktop-web',
      date: new Date().toISOString(),
      browser: browser.version(),
      os: [platform(), release(), arch(), cpus()[0]?.model],
      indexSha256: artifact.identity.indexSha256,
      artifact: artifact.identity,
      contentEncoding,
      coldNetwork: network,
      method:
        '30 new contexts with cache disabled, no boot animation, navigationStart to visible Finder contents and Dock. 30 warm Calculator launches on the same desktop, from Dock pointerdown to first observation of visible display. GPU disabled.',
      coldMs,
      warmMs,
      ...launchBudget(coldMs, warmMs)
    };
  } finally {
    await session.close();
  }
}

async function main(args) {
  const enabled = name => args.includes(`--${name}`) || args.includes(`--${name}=true`);
  const brotli = enabled('brotli');
  const trace = enabled('trace-startup');
  const enforce = enabled('enforce-budget');
  if (enforce && (!brotli || trace)) throw new Error('--enforce-budget requires a full Brotli sampling run');
  const contentEncoding = brotli ? 'br' : 'identity';
  await using artifact = await snapshotDesktopArtifact(outputRoot);
  const server = await startDesktopServer({ root: artifact.root, brotli });
  let browser;
  try {
    browser = await chromium.launch({ args: ['--disable-gpu'] });
    if (trace) return await traceStartup(browser, server, contentEncoding);
    const report = await measureStartup(browser, server, contentEncoding, artifact);
    console.log(JSON.stringify(report));
    if (enforce && !report.coldBudgetPassed) {
      console.error(`Cold startup P95 ${report.p95Ms.cold} ms exceeds ${report.coldBudgetMs} ms`);
      process.exitCode = 1;
    }
  } finally {
    await Promise.all([browser?.close(), server.close()]);
  }
}

if (import.meta.main) await main(process.argv.slice(2));
