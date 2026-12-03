import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { arch, cpus, platform, release } from 'node:os';
import { join } from 'node:path';
import { outputRoot, startDesktopServer } from './desktop-server.mjs';
import { launchEngine } from './fixtures/engines.mjs';
import { PREFERENCES, surgery } from './harness/database.mjs';
import { createSession } from './harness/session.mjs';

const server = await startDesktopServer();
const browser = await launchEngine('chromium');
try {
  const session = await createSession({
    browser,
    origin: server.origin,
    distRoot: outputRoot,
    label: 'window-recovery'
  });
  const { page, helpers } = session;
  await session.openDesktop();
  await helpers.restored();
  const cdp = await session.context.newCDPSession(page);
  const snapshotDirectory = process.env.AIAO_DESKTOP_HEAP_DIR;
  async function snapshot(name) {
    if (!snapshotDirectory) return;
    await mkdir(snapshotDirectory, { recursive: true });
    const chunks = [];
    const append = ({ chunk }) => chunks.push(chunk);
    cdp.on('HeapProfiler.addHeapSnapshotChunk', append);
    try {
      await cdp.send('HeapProfiler.takeHeapSnapshot');
      await writeFile(join(snapshotDirectory, `${name}.heapsnapshot`), chunks.join(''), { mode: 0o600 });
    } finally {
      cdp.off('HeapProfiler.addHeapSnapshotChunk', append);
    }
  }
  const sampleHeap = async () => {
    await cdp.send('HeapProfiler.collectGarbage');
    const { usedSize, embedderHeapUsedSize } = await cdp.send('Runtime.getHeapUsage');
    const { documents, nodes, jsEventListeners } = await cdp.send('Memory.getDOMCounters');
    return { usedSize, embedderHeapUsedSize, documents, nodes, jsEventListeners };
  };
  const historyRows = () =>
    surgery(session, async db => {
      const [row] = await db.shell.rows(
        'SELECT COUNT(*), COALESCE(SUM(length(patch)), 0) FROM "rxdb$rxdb_change" WHERE entity = ?',
        ['SystemPreference']
      );
      return { preferenceRows: await db.count(PREFERENCES), changeRows: row[0], patchCharacters: row[1] };
    });
  const close = async () => {
    await helpers.win('calculator').locator('.tl .c').click();
    await page.locator('.win[data-app="calculator"]').waitFor({ state: 'detached' });
  };
  const open = async () => {
    await helpers.launch('Calculator');
    await helpers.win('calculator').locator('[data-out]').waitFor();
  };
  await open();
  await close();
  const observeHistory = process.argv.includes('--history-growth');
  const totalRounds = observeHistory ? 120 : 30;
  const history = observeHistory ? [{ round: 0, ...(await historyRows()) }] : [];
  const baseline = await sampleHeap();
  await snapshot('baseline');
  const rounds = [];
  for (let round = 1; round <= totalRounds; round++) {
    await open();
    await close();
    rounds.push({ round, ...(await sampleHeap()) });
    if (observeHistory && round % 30 === 0) history.push({ round, ...(await historyRows()) });
  }
  await snapshot(`round-${totalRounds}`);
  assert.deepEqual(session.errors, []);
  const report = {
    product: 'aiao-desktop-web',
    date: new Date().toISOString(),
    browser: browser.version(),
    os: [platform(), release(), arch(), cpus()[0]?.model],
    indexSha256: createHash('sha256')
      .update(await readFile(join(outputRoot, 'index.html')))
      .digest('hex'),
    method:
      'Chromium page target, one warm-up, open Calculator via Launchpad and close until detached, explicit GC after every round. Byte counts cover the page isolate. Workers and GPU are excluded.',
    baseline,
    ...(observeHistory && { history }),
    rounds
  };
  console.log(JSON.stringify(report));
  await session.close();
} finally {
  await browser.close();
  await server.close();
}
