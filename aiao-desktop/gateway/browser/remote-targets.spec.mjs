import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium, expect } from 'playwright/test';
import { startDesktopServer } from '../../apps/e2e/src/desktop-server.mjs';
import { createHelpers } from '../../apps/e2e/src/harness/helpers.mjs';
import { loopbackCertificate } from '../test-support/loopback-certificate.mjs';
import { modelGateway, textReply } from '../test-support/model-fixture.mjs';

test('设置中登记的授权目标刷新后保持原身份，登记时显示未连接', async t => {
  const certificate = await loopbackCertificate(t);
  const desktop = await startDesktopServer({ tls: certificate.server });
  t.after(() => desktop.close());
  assert.equal(new URL(desktop.origin).protocol, 'https:');
  let finish = true;
  const { gateway } = await modelGateway(
    t,
    desktop.origin,
    (body, res) => textReply(body, res, finish),
    certificate.tls
  );
  assert.equal(new URL(gateway.url).protocol, 'https:');
  const browser = await chromium.launch({
    args: ['--disable-gpu', `--ignore-certificate-errors-spki-list=${certificate.publicKeyHash}`]
  });
  t.after(() => browser.close());
  const page = await browser.newPage({ locale: 'en-US', serviceWorkers: 'block' });
  const contacts = [];
  await page.route('https://build.example.invalid/**', route => {
    contacts.push(route.request().url());
    return route.abort();
  });
  const { win, launch, restored } = createHelpers(page);
  await page.goto(desktop.origin + '/?boot=0');
  await win('finder').waitFor();
  await launch('cladue');
  const coding = win('coding');
  await coding.getByRole('button', { name: 'Manage remote targets', exact: true }).click();
  const settings = win('settings');
  await expect(settings.locator('[data-sttitle]')).toHaveText('Remote targets');
  const pane = settings.getByRole('region', { name: 'Remote targets' });
  await expect(pane.getByLabel('Target name')).toHaveCount(0);
  const add = pane.getByRole('button', { name: 'Add target', exact: true });
  await add.click();
  await expect(pane.getByLabel('Target name')).toBeFocused();
  await pane.getByLabel('Target name').press('Escape');
  await expect(add).toBeFocused();
  await expect(pane).toContainText('No registered targets');
  async function fill(address) {
    await add.click();
    await pane.getByLabel('Target name').fill('Build node');
    await pane.getByLabel('Operating system').fill('Linux');
    await pane.getByLabel('Gateway address').fill(address);
    await pane.getByRole('checkbox', { name: 'Coding', exact: true }).check();
  }
  await fill('https://build.example.invalid');
  await pane.getByRole('button', { name: 'Register target' }).click();
  await expect(pane.locator('[data-target-id]')).toHaveCount(0);
  await pane.getByLabel('I authorize this target and the selected capabilities').check();
  await pane.getByRole('button', { name: 'Register target' }).click();
  const row = pane.locator('[data-target-id]');
  await expect(row).toContainText('Disconnected');
  await expect(row).toContainText('Linux');
  await expect(row).toContainText('Coding');
  const id = await row.getAttribute('data-target-id');
  await fill('https://build.example.invalid/');
  await pane.getByLabel('I authorize this target and the selected capabilities').check();
  await pane.getByRole('button', { name: 'Register target' }).click();
  await expect(pane.getByRole('alert')).toHaveText('This gateway address is already registered.');
  await page.reload();
  await restored();
  await expect(pane).toBeVisible();
  await expect(row).toHaveCount(1);
  await expect(row).toHaveAttribute('data-target-id', id);
  await expect(row).toContainText('https://build.example.invalid');
  await fill(gateway.url);
  await pane.getByLabel('I authorize this target and the selected capabilities').check();
  await pane.getByRole('button', { name: 'Register target' }).click();
  const local = row.filter({ hasText: gateway.url });
  await expect(local.getByLabel('Pairing code')).toHaveCount(0);
  const pairButton = local.getByRole('button', { name: 'Pair…', exact: true });
  await pairButton.click();
  await expect(local.getByLabel('Pairing code')).toBeFocused();
  const localId = await local.getAttribute('data-target-id');
  assert.notEqual(localId, id);
  async function pair(code) {
    await local.getByLabel('Pairing code').fill(code);
    await local.getByRole('button', { name: 'Connect', exact: true }).click();
  }
  await pair('invalid');
  await expect(local).toContainText('Pairing rejected');
  await expect(local.locator('[data-connection-id]')).toHaveCount(0);
  await pair(gateway.issue());
  await expect(local).toContainText('Connected');
  const lease = local.locator('[data-connection-id]');
  const first = await lease.textContent();
  assert.ok(first);
  await local.getByRole('button', { name: 'Disconnect' }).click();
  await expect(local).toContainText('Disconnected');
  await expect(lease).toHaveCount(0);
  await pairButton.click();
  await pair(gateway.issue());
  await expect(lease).toBeVisible();
  assert.notEqual(await lease.textContent(), first);
  await expect(local).toHaveAttribute('data-target-id', localId);
  await expect(row.filter({ hasText: 'https://build.example.invalid' })).toContainText('Disconnected');
  await launch('cladue');
  await expect(coding.locator('[data-connected-target]')).toContainText('Build node');
  await expect(coding.locator('[data-connected-target]')).toContainText(gateway.url);
  await expect(coding.getByRole('status')).toHaveText('Connected');
  const shortcuts = coding.getByRole('list', { name: 'Coding environments' });
  const current = shortcuts.getByRole('button', { name: 'Build node', exact: true });
  const alternate = shortcuts.getByRole('button', { name: /build\.example\.invalid/u });
  await expect(current).toHaveAttribute('aria-current', 'true');
  await expect(alternate).toContainText('https://build.example.invalid');
  await current.press('Enter');
  const composer = coding.getByLabel('Message');
  await expect(composer).toBeFocused();
  await composer.fill('Draft before choosing another environment');
  await alternate.press('Enter');
  const readyTargetChoice = coding.getByRole('combobox', { name: 'Target', exact: true });
  await expect(readyTargetChoice).toHaveValue(id);
  const pairingCode = coding.getByLabel('Pairing code');
  await expect(pairingCode).toBeFocused();
  await pairingCode.press('Escape');
  await expect(alternate).toBeFocused();
  await expect(composer).toHaveValue('Draft before choosing another environment');
  const choose = coding.getByRole('button', { name: 'Choose environment', exact: true });
  await choose.press('Enter');
  await expect(readyTargetChoice).toHaveValue(localId);
  await expect(readyTargetChoice).toBeFocused();
  await readyTargetChoice.press('Escape');
  await expect(choose).toBeFocused();
  assert.deepEqual(contacts, []);
  await composer.fill('Hello registered target');
  await coding.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(coding.locator('[data-reply]')).toHaveText('桌面', { timeout: 20_000 });
  await coding.getByLabel('Message').fill('Keep the draft on this target');
  await coding.locator('.environment-info > summary').click();
  const changeEnvironment = coding.getByRole('button', { name: 'Change environment', exact: true });
  await changeEnvironment.click();
  const targetChoice = coding.getByRole('combobox', { name: 'Target', exact: true });
  await expect(targetChoice).toBeFocused();
  await expect(targetChoice).toHaveValue(localId);
  await targetChoice.selectOption(id);
  await expect(coding.getByLabel('Pairing code')).toBeVisible();
  await expect(coding.getByRole('button', { name: 'Send', exact: true })).toBeDisabled();
  await coding.getByRole('button', { name: 'Cancel environment change', exact: true }).click();
  await expect(coding.getByLabel('Message')).toHaveValue('Keep the draft on this target');
  await expect(coding.getByRole('status')).toHaveText('Connected');
  await coding.locator('.environment-info > summary').click();
  await changeEnvironment.click();
  await targetChoice.selectOption(id);
  await targetChoice.press('Escape');
  await expect(targetChoice).toHaveCount(0);
  await expect(coding.locator('.environment-info > summary')).toBeFocused();
  finish = false;
  await expect(coding.getByRole('status')).toHaveText('Connected');
  await coding.getByLabel('Message').fill('Recover the partial turn');
  await coding.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(
    coding.locator('article').filter({ hasText: 'Recover the partial turn' }).locator('[data-reply]')
  ).toHaveText('桌面', { timeout: 20_000 });
  gateway.revoke();
  await expect(coding.getByRole('status')).toHaveText('Disconnected');
  await coding.getByRole('combobox', { name: 'Target', exact: true }).selectOption(localId);
  await coding.getByLabel('Pairing code').fill(gateway.issue());
  await coding.getByRole('button', { name: 'Connect', exact: true }).click();
  const history = coding.getByRole('region', { name: 'Conversation history' });
  await expect(history).toContainText('Recover the partial turn');
  await expect(history).toContainText('桌面');
  await expect(history).toContainText('Reply interrupted');
  assert.deepEqual(contacts, []);
  await coding.getByLabel('Message').fill('Unsent draft from the first environment');

  const { gateway: destination, requests } = await modelGateway(
    t,
    desktop.origin,
    (body, res) => textReply(body, res, true, false, ['Response from the second gateway']),
    certificate.tls
  );
  await coding.locator('.environment-info > summary').click();
  await changeEnvironment.click();
  await coding.getByRole('button', { name: 'Manage remote targets', exact: true }).click();
  await expect(pane).toBeVisible();
  await fill(destination.url);
  await pane.getByLabel('Target name').fill('Second build node');
  await pane.getByLabel('I authorize this target and the selected capabilities').check();
  await pane.getByRole('button', { name: 'Register target' }).click();
  const destinationRow = row.filter({ hasText: destination.url });
  await expect(destinationRow).toContainText('Second build node');
  const destinationId = await destinationRow.getAttribute('data-target-id');
  assert.ok(destinationId);
  await launch('cladue');
  await targetChoice.selectOption(destinationId);
  const destinationCode = destination.issue();
  await coding.getByLabel('Pairing code').fill('incorrect-code');
  await coding.getByRole('button', { name: 'Connect', exact: true }).click();
  await expect(coding.getByRole('alert').filter({ hasText: 'Pairing rejected' })).toBeVisible();
  await expect(coding.locator('[data-connected-target]')).toContainText('Build node');
  await expect(coding.getByLabel('Message')).toHaveValue('Unsent draft from the first environment');
  await expect(history).toContainText('Recover the partial turn');

  const requested = Promise.withResolvers();
  await page.route(`${destination.url}/pair`, route => requested.resolve(route), { times: 1 });
  await coding.getByLabel('Pairing code').fill(destinationCode);
  await coding.getByRole('button', { name: 'Connect', exact: true }).click();
  const pendingPair = await requested.promise;
  await coding.getByRole('button', { name: 'Cancel environment change', exact: true }).click();
  await pendingPair.abort().catch(() => undefined);
  await expect(coding.getByLabel('Message')).toHaveValue('Unsent draft from the first environment');
  await expect(coding.locator('.endpoint').getByRole('status')).toHaveText('Connected');

  await coding.locator('.environment-info > summary').click();
  await changeEnvironment.click();
  await targetChoice.selectOption(destinationId);
  await coding.getByLabel('Pairing code').fill(destinationCode);
  await coding.getByRole('button', { name: 'Connect', exact: true }).click();
  await expect(coding.locator('[data-connected-target]')).toContainText('Second build node');
  await expect(coding.getByRole('status')).toHaveText('Connected');
  await expect(composer).toBeFocused();
  await expect(coding.getByLabel('Message')).toHaveValue('');
  await coding.getByLabel('Message').fill('Run the first task in the new environment');
  await coding.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(coding.locator('[data-reply]')).toHaveText('Response from the second gateway');
  assert.equal(requests.length, 1);
  const received = JSON.stringify(requests[0].messages);
  assert.match(received, /Run the first task in the new environment/u);
  assert.doesNotMatch(received, /Unsent draft from the first environment|Hello registered target/u);
});
