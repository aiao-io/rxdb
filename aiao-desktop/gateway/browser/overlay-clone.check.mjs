import { createSdkMcpServer, query, tool } from '@anthropic-ai/claude-agent-sdk';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { promisify } from 'node:util';
import { expect } from 'playwright/test';
import { modelFixture, textReply, toolReply } from '../test-support/model-fixture.mjs';
import { pairedOverlay } from './paired-overlay.mjs';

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
  return { source, head };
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

test('Claude SDK 克隆后登记远程仓库和未推送提交', async t => {
  const checkout = await pairedOverlay(t, { seedRepository: false });
  const { coding, external, git, inspect, page, win } = checkout;
  await expect(coding.getByText('The worktree has no matching GitHub origin, branch and commit.')).toBeVisible();
  const published = await publishedRepository(t);
  const publishedHead = await published.head();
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
  assert.deepEqual(external, []);
});
