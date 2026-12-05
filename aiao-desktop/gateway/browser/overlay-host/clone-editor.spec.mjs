import { createSdkMcpServer, query, tool } from '@anthropic-ai/claude-agent-sdk';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { expect } from 'playwright/test';
import { modelFixture, textReply, toolReply } from '../../test-support/model-fixture.mjs';
import { githubUpstream } from '../github-upstream.mjs';
import { pairedOverlay } from '../paired-overlay.mjs';
import { serveLocalVscode, VSCODE } from './workbench-artifact.mjs';

const run = promisify(execFile);
const origin = 'https://github.com/example/sdk-notebook';
const branch = 'feature/claude-clone';
const toolName = 'mcp__fixture__clone_checkout';
const toolUseId = 'toolu_clone_checkout';
const commitConfig = ['-c', 'user.name=Fixture', '-c', 'user.email=test@example.invalid', '-c', 'commit.gpgsign=false'];

async function publishedRepository(t) {
  const source = await mkdtemp(join(tmpdir(), 'adesk-claude-clone-'));
  t.after(() => rm(source, { recursive: true, force: true }));
  const git = (...args) => run('git', args, { cwd: source });
  await git('init', '-b', branch);
  await writeFile(join(source, 'README.md'), 'Published files\n');
  await git('add', 'README.md');
  await git(...commitConfig, 'commit', '-m', 'Published version');
  const head = async () => (await git('rev-parse', 'HEAD')).stdout.trim();
  return { source, head, git };
}

async function cloneFromClaude(t, checkout, source) {
  let sentTool = false;
  const { cwd, env, requests } = await modelFixture(t, (body, res) => {
    if (!sentTool) {
      sentTool = true;
      return toolReply(body, res, toolName, {}, toolUseId);
    }
    return textReply(body, res);
  });
  const clone = tool('clone_checkout', 'Clone the fixture repository and make a local commit.', {}, async () => {
    await checkout.git('clone', '--no-local', '--', source, '.');
    await checkout.git('remote', 'set-url', 'origin', `${origin}.git`);
    await writeFile(join(checkout.root, 'PRIVATE-NOTE.txt'), 'Remote workspace only\n');
    await checkout.git('add', 'PRIVATE-NOTE.txt');
    await checkout.git(...commitConfig, 'commit', '-m', 'Unpublished version');
    return { content: [{ type: 'text', text: 'Cloned and committed in the remote worktree' }] };
  });
  const session = query({
    prompt: 'Clone the fixture repository and make a commit with the fixture tool.',
    options: {
      cwd,
      env,
      abortController: new AbortController(),
      tools: [],
      allowedTools: [toolName],
      permissionMode: 'dontAsk',
      maxTurns: 2,
      settingSources: [],
      strictMcpConfig: true,
      mcpServers: { fixture: createSdkMcpServer({ name: 'fixture', tools: [clone] }) },
      persistSession: false
    }
  });
  const timeout = setTimeout(() => session.close(), 25_000);
  try {
    const events = await Array.fromAsync(session);
    assert.ok(events.some(event => event.type === 'result' && event.subtype === 'success' && !event.is_error));
    const toolResult = requests
      .flatMap(request => request.messages)
      .flatMap(message => message.content)
      .find(block => block.type === 'tool_result' && block.tool_use_id === toolUseId);
    assert.ok(toolResult && !toolResult.is_error, JSON.stringify(toolResult));
    assert.match(JSON.stringify(toolResult.content), /Cloned and committed in the remote worktree/u);
  } finally {
    clearTimeout(timeout);
    session.close();
  }
}

test('US-214 AC#17：Claude 克隆含未推送提交的工作树，只把未提交改动回显到本地', async t => {
  const checkout = await pairedOverlay(t, {
    seedRepository: false,
    browserArgs: ['--disable-features=LocalNetworkAccessChecks']
  });
  const { coding, external, git, inspect, launch, page, root, win } = checkout;
  await page.route(`${VSCODE}/**`, serveLocalVscode);
  await page.addInitScript(workbenchOrigin => {
    if (location.origin !== workbenchOrigin) return;
    const url = new URL(location.href);
    url.searchParams.set('workbench-verify', '');
    history.replaceState(null, '', url);
  }, VSCODE);
  await expect(coding.getByText('The worktree has no matching GitHub origin, branch and commit.')).toBeVisible();
  const published = await publishedRepository(t);
  const publishedHead = await published.head();
  const { upstream, publish } = await githubUpstream(t, page, published.git, {
    repository: 'example/sdk-notebook',
    branch
  });
  await publish();
  await cloneFromClaude(t, checkout, published.source);
  const unpublishedHead = (await git('rev-parse', 'HEAD')).stdout.trim();
  assert.notEqual(unpublishedHead, publishedHead);
  assert.equal((await git('rev-parse', 'HEAD^')).stdout.trim(), publishedHead);
  assert.equal(await published.head(), publishedHead);

  await inspect.click();
  const saved = coding.getByRole('region', { name: 'Saved remote checkouts' });
  await expect(saved).toContainText(`${origin} · ${branch} · ${unpublishedHead}`);
  await expect(coding.getByText('No matching local checkout.')).toBeVisible();
  await coding.getByRole('button', { name: 'Open clone dialog' }).click();
  const dialog = win('github').filter({ has: page.locator('[data-github-repository]') });
  await expect(dialog.locator('[data-github-repository]')).toHaveValue('example/sdk-notebook');
  await expect(dialog.getByRole('textbox', { name: 'GitHub branch' })).toHaveValue(branch);
  await dialog.locator('[data-github-open-remote]').click();
  const github = win('github').filter({ hasText: 'example/sdk-notebook' });
  await expect(github.locator('[data-github-repository-name]')).toHaveText('example/sdk-notebook');
  await github.getByRole('button', { name: 'Open in Aiao Code', exact: true }).click();
  const workbench = win('vscode').frameLocator('iframe');
  const document = workbench.locator('body');
  const tree = path => workbench.locator(`[data-tree-path="${path}"]`);
  const editor = text => workbench.locator('.cm-content').filter({ hasText: text });
  const injected = () => document.evaluate(() => window.workbench.session.getRemoteWrites()?.paths ?? []);
  const head = () =>
    document.evaluate(async () => {
      const { backend, state } = window.workbench.session;
      return (await backend.status(state.projectId)).head;
    });
  const privateFileAbsent = async () => {
    await expect(tree('PRIVATE-NOTE.txt')).toHaveCount(0);
    const paths = await document.evaluate(() => Object.keys(window.workbench.session.getSavedSnapshot().files));
    assert.deepEqual(paths, ['README.md']);
    assert.equal((await upstream('rev-parse', `refs/heads/${branch}`)).trim(), publishedHead);
    await assert.rejects(upstream('cat-file', '-e', `${unpublishedHead}^{commit}`));
  };
  await expect(tree('README.md')).toBeVisible({ timeout: 60_000 });
  await tree('README.md').click();
  await expect(editor('Published files')).toBeVisible();
  await privateFileAbsent();
  const localBase = await head();
  assert.match(localBase, /^[a-f0-9]{40}$/u);
  assert.notEqual(localBase, unpublishedHead);
  await launch('Remote Coding');
  await expect(coding.getByRole('button', { name: 'Open local checkout' })).toBeVisible();
  await coding.getByRole('checkbox', { name: 'Live updates' }).check();
  await writeFile(join(root, 'README.md'), 'Uncommitted overlay text\n');
  const row = coding.locator('[data-overlay-path="README.md"]');
  await expect(row).toContainText('Modified', { timeout: 20_000 });
  await page.locator('#dock .di[data-app="vscode"]').click();
  await tree('README.md').click();
  await expect(editor('Uncommitted overlay text')).toBeVisible({ timeout: 30_000 });
  await expect.poll(injected).toEqual(['README.md']);
  await privateFileAbsent();

  await git('add', 'README.md');
  await git(...commitConfig, 'commit', '-m', 'Retain change only on remote');
  const remoteHead = (await git('rev-parse', 'HEAD')).stdout.trim();
  await launch('Remote Coding');
  await expect(coding.getByText(remoteHead, { exact: true })).toHaveCount(2, { timeout: 20_000 });
  await expect(row).toContainText('After the commit is pushed, use Fetch origin and Pull in GitHub Desktop.');
  await expect.poll(injected).toEqual(['README.md']);
  assert.equal(await head(), localBase);

  await coding.getByRole('button', { name: 'Open local checkout' }).click();
  await github.locator('[data-github-tab="changes"]').click();
  const change = github.locator('.gd-row:has([data-file-path="README.md"]) .gh-file-checkbox');
  await change.check();
  await expect(change).toHaveAccessibleName('Unstage file');
  await github.locator('[data-github-commit-message]').fill('Keep the echoed modification locally');
  await github.locator('[data-github-commit]').click();
  await expect(github.locator('[data-github-notice]')).toContainText('Committed');
  await expect.poll(head).not.toBe(localBase);
  await expect.poll(injected).toEqual([]);
  await page.locator('#dock .di[data-app="vscode"]').click();
  await expect(editor('Uncommitted overlay text')).toBeVisible();
  await privateFileAbsent();
  await launch('Remote Coding');
  await expect(row).toHaveCount(0, { timeout: 20_000 });
  assert.deepEqual(external, []);
  const localHead = await head();
  console.log(
    'Claude clone HEAD checkpoints:',
    JSON.stringify({ publishedHead, unpublishedHead, remoteHead, localBase, localHead })
  );
  console.log('Published-only checkout, uncommitted echo and local HEAD cleanup confirmed.');
});
