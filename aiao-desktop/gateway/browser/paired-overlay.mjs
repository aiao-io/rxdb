import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium, expect } from 'playwright/test';
import { startDesktopServer } from '../../apps/e2e/src/desktop-server.mjs';
import { createHelpers } from '../../apps/e2e/src/harness/helpers.mjs';
import { operatorGateway } from '../operator.mjs';
import { sampleGatewayClock } from '../test-support/clock-calibration.mjs';
import { forkGateway } from '../test-support/fork-gateway.mjs';
import { loopbackCertificate } from '../test-support/loopback-certificate.mjs';

const run = promisify(execFile);

async function restartableGateway(t, origin, root, tls) {
  const cwd = await mkdtemp(join(tmpdir(), 'adesk-overlay-restart-'));
  t.after(() => rm(cwd, { recursive: true, force: true }));
  const options = { cwd, overlayRoot: root, tls };
  const first = await forkGateway(t, origin, options);
  const port = Number(new URL(first.url).port);
  return {
    url: first.url,
    pid: first.pid,
    issue: () => first.code,
    stop: first.kill,
    restart: () => forkGateway(t, origin, { ...options, tls: { ...tls, port } })
  };
}

async function seedWorktree(root, git) {
  await git('init', '-b', 'main');
  await git('remote', 'add', 'origin', 'git@github.com:Example/Notebook.git');
  await writeFile(join(root, 'edit.txt'), 'original');
  await writeFile(join(root, 'delete.txt'), 'original');
  await git('add', '.');
  await git(
    '-c',
    'user.name=Fixture',
    '-c',
    'user.email=test@example.invalid',
    '-c',
    'commit.gpgsign=false',
    'commit',
    '--allow-empty',
    '-m',
    'base'
  );
}

export async function pairedOverlay(t, { restartable = false, seedRepository = true, browserArgs = [] } = {}) {
  const root = await mkdtemp(join(tmpdir(), 'adesk-overlay-match-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const git = (...args) => run('git', args, { cwd: root });
  if (seedRepository) await seedWorktree(root, git);
  const certificate = restartable && (await loopbackCertificate(t));
  const desktop = await startDesktopServer({ tls: certificate ? certificate.server : undefined });
  t.after(() => desktop.close());
  const gateway =
    certificate ?
      await restartableGateway(t, desktop.origin, root, certificate.tls)
    : await operatorGateway(desktop.origin, 'fixture-not-a-credential', { overlayRoot: root });
  if (!restartable) t.after(() => gateway.close());
  const args = ['--disable-gpu', ...browserArgs];
  if (certificate) args.push(`--ignore-certificate-errors-spki-list=${certificate.publicKeyHash}`);
  const browser = await chromium.launch({ args });
  t.after(() => browser.close());
  const page = await browser.newPage({ locale: 'en-US', serviceWorkers: 'block' });
  const external = [];
  await page.route('**/*', route => {
    const { origin, hostname } = new URL(route.request().url());
    if ([desktop.origin, gateway.url].includes(origin)) return route.continue();
    if (hostname === 'github.com' || hostname.endsWith('.github.com')) external.push(origin);
    return route.abort();
  });
  const { launch, win, openTerminal, runInShell, xtermText } = createHelpers(page);
  await page.goto(desktop.origin + '/?boot=0');
  await win('finder').waitFor();
  await launch('GitHub Desktop');
  const app = win('github');
  await app.locator('[data-github-repository-menu]').click();
  const menu = app.locator('[data-github-repository-menu-popup]');
  await menu.getByRole('button', { name: 'Add', exact: true }).click();
  await menu.getByRole('menuitem', { name: 'Create New Repository…' }).click();
  await app.locator('[data-github-new-repository]').fill('Overlay Local');
  await app.locator('[data-github-create]').click();
  await expect(app.locator('[data-github-repository-name]')).toHaveText('Overlay Local');
  await expect(app.locator('[data-github-sync-action]')).toBeEnabled();
  await page.getByRole('menuitem', { name: 'Repository', exact: true }).click();
  await page.getByRole('menuitem', { name: 'Repository Settings…', exact: true }).click();
  const origin = app.getByRole('textbox', { name: 'Primary Remote Repository (origin) URL' });
  await origin.fill('https://github.com/example/notebook.git');
  await origin.press('Enter');
  await expect(origin).toHaveCount(0);
  await launch('Settings');
  await win('settings').locator('[data-sec="network"]').click();
  const pane = win('settings').getByRole('region', { name: 'Remote targets' });
  await pane.getByLabel('Target name').fill('Fixture');
  await pane.getByLabel('Operating system').fill('Linux');
  await pane.getByLabel('Gateway address').fill(gateway.url);
  await pane.getByRole('checkbox', { name: 'Coding', exact: true }).check();
  await pane.locator('input[value="overlay"]').check();
  await pane.getByLabel('I authorize this target and the selected capabilities').check();
  await pane.getByRole('button', { name: 'Register target' }).click();
  const row = pane.locator('[data-target-id]');
  const targetId = await row.getAttribute('data-target-id');
  await row.getByLabel('Pairing code').fill(gateway.issue());
  const exchange = page.waitForResponse(
    response => response.url() === `${gateway.url}/pair` && response.request().method() === 'POST'
  );
  await row.getByRole('button', { name: 'Connect', exact: true }).click();
  await expect(row).toContainText('Connected');
  const paired = await exchange;
  const sampleClock = async () => {
    const { token } = await paired.json();
    return sampleGatewayClock(page, gateway.url, token);
  };
  await launch('Remote Coding');
  const coding = win('coding');
  const inspect = coding.getByRole('button', { name: 'Check repository pairing' });
  await inspect.click();
  if (seedRepository) await expect(coding.getByRole('listitem')).toContainText('Overlay Local');
  return {
    root,
    git,
    gateway,
    page,
    external,
    launch,
    win,
    openTerminal,
    runInShell,
    xtermText,
    targetId,
    coding,
    inspect,
    sampleClock
  };
}
