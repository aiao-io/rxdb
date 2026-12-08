import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { chromium, expect } from 'playwright/test';
import { startDesktopServer } from '../../apps/e2e/src/desktop-server.mjs';
import { createHelpers } from '../../apps/e2e/src/harness/helpers.mjs';
import { operatorGateway } from '../operator.mjs';

async function project(root, name) {
  const path = join(root, name);
  await mkdir(path, { recursive: true });
  const git = (...args) => execFileSync('git', ['-C', path, ...args], { stdio: 'pipe' });
  git('init', '-qb', 'main');
  await writeFile(join(path, 'file.txt'), name);
  git('add', 'file.txt');
  git('-c', 'user.name=fixture', '-c', 'user.email=fixture@example.com', 'commit', '-qm', 'fixture');
}

test('cladue 连接网关后选择项目并保留每个项目的草稿', { timeout: 40_000 }, async () => {
  await using resources = new AsyncDisposableStack();
  const projectsRoot = await mkdtemp(join(tmpdir(), 'adesk-projects-browser-'));
  resources.defer(() => rm(projectsRoot, { recursive: true, force: true }));
  await project(projectsRoot, 'alpha');
  await project(projectsRoot, 'team/beta');
  const desktop = await startDesktopServer();
  resources.defer(() => desktop.close());
  const gateway = await operatorGateway(desktop.origin, 'fixture', { projectsRoot });
  resources.defer(() => gateway.close());
  const browser = await chromium.launch();
  resources.defer(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    locale: 'en-US',
    serviceWorkers: 'block'
  });
  await page.route('**/*', route =>
    [desktop.origin, gateway.url].includes(new URL(route.request().url()).origin) ? route.continue() : route.abort()
  );
  const { launch, win } = createHelpers(page);
  await page.goto(desktop.origin + '/?boot=0');
  await win('finder').waitFor();
  await launch('cladue');
  const app = win('coding');
  await app.getByLabel('Gateway port').fill(new URL(gateway.url).port);
  await app.getByLabel('Pairing code').fill(gateway.issue());
  await app.getByRole('button', { name: 'Connect', exact: true }).click();
  const projects = app.getByRole('combobox', { name: 'Select Git project' });
  const message = app.getByRole('textbox', { name: 'Message' });
  await expect(message).toBeDisabled();
  await projects.selectOption({ label: 'alpha' });
  await message.fill('alpha draft');
  await projects.selectOption({ label: 'team/beta' });
  await expect(message).toBeEnabled();
  await expect(message).toHaveValue('');
  await message.fill('beta draft');
  await projects.selectOption({ label: 'alpha' });
  await expect(message).toHaveValue('alpha draft');
});
