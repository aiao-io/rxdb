import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { expect } from 'playwright/test';
import { createHelpers } from '../../../apps/e2e/src/harness/helpers.mjs';
import { modelFixture, textReply, toolReply } from '../../test-support/model-fixture.mjs';
import { githubUpstream } from '../github-upstream.mjs';
import { pairedOverlay } from '../paired-overlay.mjs';
import { serveLocalVscode, VSCODE } from './workbench-artifact.mjs';

async function narrowDarkWindow(page, coding) {
  const { launch, win } = createHelpers(page);
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  await launch('Settings');
  const settings = win('settings');
  await settings.locator('[data-sec="appearance"]').click();
  await settings.locator('[data-appear="dark"]').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await launch('cladue');

  const handle = coding.locator('[data-rz="e"]');
  await handle.click({ trial: true });
  const window = await coding.boundingBox();
  const edge = await handle.boundingBox();
  assert.ok(window && edge);
  const x = edge.x + edge.width / 2;
  const y = edge.y + edge.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - window.width + 640, y, { steps: 6 });
  await page.mouse.up();
  await expect(coding).toHaveCSS('width', '640px');
  await expect(coding.locator('app-remote-coding')).toHaveCSS('background-color', 'rgb(35, 35, 33)');
  const chrome = coding.locator('.chrome');
  assert.ok(await chrome.evaluate(element => element.scrollWidth <= element.clientWidth));
  await expect(chrome.getByRole('button', { name: 'Back to previous session' })).toBeVisible();
  await expect(chrome.getByRole('button', { name: 'Forward to next session' })).toBeVisible();
}

const taskBranch = 'tasks/cladue-handoff';

test('cladue continues a cancelled worktree turn while New starts with a separate context', async t => {
  const original = 'Keep the notebook context for this task.';
  const followUp = 'Continue the notebook task.';
  const independent = 'Start an independent task.';
  const fixture = await modelFixture(t, (body, res) => {
    const text = JSON.stringify(body.messages);
    if (text.includes(followUp)) return textReply(body, res, true, false, ['Continued the original task']);
    if (text.includes(independent)) return textReply(body, res, true, false, ['Started a separate task']);
    return textReply(body, res, false, false, ['Partial worktree reply']);
  });
  const { coding } = await pairedOverlay(t, {
    seedLocal: false,
    taskBranch,
    taskModel: fixture.env.ANTHROPIC_BASE_URL,
    taskPairingCode: 'cladue-fixture-fixed-02',
    taskTls: true
  });
  await coding.getByRole('button', { name: 'Close workspace' }).click();
  const composer = coding.getByRole('textbox', { name: 'Message' });
  const send = coding.getByRole('button', { name: 'Send', exact: true });
  await composer.fill(original);
  await send.click();
  await expect(coding.locator('[data-reply]')).toHaveText('Partial worktree reply', { timeout: 20_000 });
  await coding.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(coding.getByRole('status')).toHaveText('Cancelled', { timeout: 20_000 });
  await expect(coding.getByText('Continuing this conversation', { exact: true })).toBeVisible();
  await composer.fill(followUp);
  await send.click();
  await expect(coding.locator('[data-reply]').last()).toHaveText('Continued the original task', { timeout: 20_000 });
  assert.ok(JSON.stringify(fixture.requests.at(-1).messages).includes(original));
  await coding.getByRole('button', { name: 'New', exact: true }).click();
  await expect(coding.getByText('Continuing this conversation', { exact: true })).toHaveCount(0);
  await composer.fill(independent);
  await send.click();
  await expect(coding.locator('[data-reply]')).toHaveText('Started a separate task', { timeout: 20_000 });
  const context = JSON.stringify(fixture.requests.at(-1).messages);
  assert.ok(!context.includes(original) && !context.includes(followUp));
});

test('cladue edits the selected worktree and GitHub Desktop pulls the pushed commit into Aiao Code', async t => {
  const proposed = 'Updated by cladue\n';
  const newText = 'Reviewed by the operator\n';
  const draft = 'Update the task file.';
  const prompt = `${draft} @edit.txt`;
  const continueToApproval = Promise.withResolvers();
  const replyChunks = [
    '## Updated\n\n- Edited `edit.txt`\n\n```',
    'text\nReviewed by the operator\n```\n\n[Details](https://example.invalid/docs)',
    '\n\n![Hidden resource](https://example.invalid/image)\n\n<img src="https://example.invalid/raw">'
  ];
  const fixture = await modelFixture(t, (body, res) => {
    const results = body.messages.flatMap(message => message.content).filter(block => block.type === 'tool_result');
    if (!results.length) {
      assert.ok(body.messages.some(message => JSON.stringify(message.content).includes(prompt)));
      return toolReply(body, res, 'mcp__workspace__read_file', { name: 'edit.txt' }, 'toolu_read');
    }
    if (results.length === 1) {
      const version = JSON.stringify(results[0]).match(/[a-f0-9]{64}/u)?.[0];
      void continueToApproval.promise.then(() =>
        toolReply(
          body,
          res,
          'mcp__workspace__write_file',
          { name: 'edit.txt', version, content: proposed },
          'toolu_write'
        )
      );
      return;
    }
    textReply(body, res, true, false, replyChunks);
  });
  const { root, git, page, launch, win, coding } = await pairedOverlay(t, {
    seedLocal: false,
    taskBranch,
    taskModel: fixture.env.ANTHROPIC_BASE_URL,
    taskTls: true,
    taskPairingCode: 'cladue-fixture-fixed-01'
  });
  assert.equal(new URL(page.url()).protocol, 'https:');
  await page.route(`${VSCODE}/**`, serveLocalVscode);
  await page.addInitScript(origin => {
    if (location.origin !== origin) return;
    const url = new URL(location.href);
    url.searchParams.set('workbench-verify', '');
    history.replaceState(null, '', url);
  }, VSCODE);
  const { publish, upstream } = await githubUpstream(t, page, git, { branch: taskBranch });
  const commit = async (path, message) => {
    await git('add', path);
    await git(
      '-c',
      'user.name=Fixture',
      '-c',
      'user.email=fixture@example.invalid',
      '-c',
      'commit.gpgsign=false',
      'commit',
      '-m',
      message
    );
    return (await git('rev-parse', 'HEAD')).stdout.trim();
  };
  await writeFile(join(root, 'README.md'), '# Overlay Local\n');
  await mkdir(join(root, 'src', 'lib'), { recursive: true });
  await mkdir(join(root, 'docs'));
  await writeFile(join(root, 'src', 'lib', 'guide.md'), 'Source guide\n');
  await writeFile(join(root, 'docs', 'guide.md'), 'Project guide\n');
  await git('add', 'src', 'docs');
  const remoteBase = await commit('README.md', 'Shared starting point');
  await publish();
  const github = win('github');
  const cloneTaskBranch = async () => {
    await coding.getByRole('button', { name: 'Open clone dialog' }).click();
    await expect(github.locator('[data-github-repository]')).toHaveValue('example/notebook');
    await expect(github.getByRole('textbox', { name: 'GitHub branch' })).toHaveValue(taskBranch);
    await github.locator('[data-github-open-remote]').click();
    await expect(github.locator('[data-github-branch-menu]')).toContainText(taskBranch);
  };
  await cloneTaskBranch();
  const history = github.locator('[data-github-tab="history"]');
  const localHead = github.locator('[data-github-commit-sha]').first();
  await history.click();
  await expect(localHead).toHaveAttribute('title', /^[a-f0-9]{40}$/u);
  const localBase = await localHead.getAttribute('title');
  await launch('cladue');
  const workspace = coding.locator('.composer-footer').getByRole('button', { name: 'Workspace', exact: true });
  const workspacePanel = coding.getByRole('dialog', { name: 'Workspace', exact: true });
  const closeWorkspace = workspacePanel.getByRole('button', { name: 'Close workspace' });
  const checkRepository = workspacePanel.getByRole('button', { name: 'Check repository pairing' });
  await checkRepository.click();
  const checkoutStatus = workspacePanel.getByRole('group', { name: 'Local checkout version' });
  await expect(checkoutStatus.getByText('Remote commit integrated')).toBeVisible();
  await expect(workspacePanel.getByRole('combobox', { name: 'Web desktop Git directory' })).toHaveText(
    /Documents\/GitHub\/[^/]+$/u
  );
  const chooseHost = workspacePanel.getByRole('button', { name: 'Choose host project', exact: true });
  await chooseHost.click();
  const target = coding.getByRole('combobox', { name: 'Target', exact: true });
  await expect(target).toBeFocused();
  await target.press('Escape');
  await expect(chooseHost).toBeFocused();
  await expect(checkoutStatus.locator('code').first()).toHaveAttribute('title', localBase);
  await expect(checkoutStatus.locator('code').last()).toHaveAttribute('title', remoteBase);
  await coding.getByRole('button', { name: 'Open local checkout' }).click();
  await github.locator('[data-github-branch-select]').selectOption('main');
  await expect(github.locator('[data-github-notice]')).toContainText('Switched to main');
  await github.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(github).toHaveCount(0);
  await launch('cladue');
  await expect(
    workspacePanel.getByText('Choose a host project with the same GitHub repository and branch.')
  ).toBeVisible();
  await expect(
    workspacePanel.getByRole('button', { name: 'Pull host commit into this desktop project', exact: true })
  ).toHaveCount(0);
  await cloneTaskBranch();
  await launch('cladue');
  await expect(checkoutStatus.getByText('Remote commit integrated')).toBeVisible();
  await expect(coding.getByRole('checkbox', { name: 'Live updates' })).toHaveCount(0);
  await closeWorkspace.click();
  await expect(coding.getByText('No saved conversations', { exact: true })).toBeVisible();
  await narrowDarkWindow(page, coding);
  await workspace.press('Enter');
  await expect(closeWorkspace).toBeFocused();
  assert.ok(
    await workspacePanel.locator('.workspace-dialog-content').evaluate(node => node.scrollWidth <= node.clientWidth)
  );
  await expect(checkRepository).toBeEnabled();
  await checkRepository.press('Enter');
  await expect(checkoutStatus).toBeVisible();
  await closeWorkspace.press('Escape');
  await expect(workspace).toBeFocused();
  const composer = coding.getByRole('textbox', { name: 'Message' });
  const filesButton = coding.getByRole('button', { name: 'Files', exact: true });
  const expandInspector = coding.getByRole('button', { name: 'Expand inspection panel', exact: true });
  const files = coding.getByRole('region', { name: 'Files', exact: true });
  const file = files.getByRole('button', { name: 'edit.txt' });
  await composer.fill('a'.repeat(8192));
  await filesButton.click();
  await file.click();
  const addReference = files.getByRole('button', { name: 'Add file reference', exact: true });
  await expect(addReference).toBeDisabled({ timeout: 5_000 });
  await composer.fill(draft);
  await expandInspector.click();
  await expect(composer).toBeHidden();
  await addReference.press('Enter');
  await expect(composer).toBeFocused();
  await expect(composer).toHaveValue(`${prompt} `);
  assert.equal(fixture.requests.length, 0);
  await filesButton.click();
  const matches = coding.getByRole('listbox', { name: 'Worktree files' });
  await composer.fill('Email editor@example.invalid');
  await expect(matches).toHaveCount(0);
  await composer.fill(`${draft} @`);
  await expect(matches.getByRole('option', { name: 'delete.txt', exact: true })).toBeVisible();
  await composer.press('ArrowDown');
  await expect(matches.getByRole('option', { name: 'README.md', exact: true })).toHaveAttribute(
    'aria-selected',
    'true'
  );
  await composer.press('ArrowDown');
  await expect(matches.getByRole('option', { name: 'delete.txt', exact: true })).toHaveAttribute(
    'aria-selected',
    'true'
  );
  await composer.press('Escape');
  await expect(matches).toHaveCount(0);
  await expect(composer).toHaveValue(`${draft} @`);
  await composer.fill('Review @edi before the handoff.');
  await composer.press('Home');
  for (let i = 0; i < 'Review @edi'.length; i++) await composer.press('ArrowRight');
  await matches.getByRole('option', { name: 'edit.txt', exact: true }).click();
  await expect(composer).toBeFocused();
  await expect(composer).toHaveValue('Review @edit.txt before the handoff.');
  await composer.fill(`${draft} @edi`);
  await expect(matches.getByRole('option', { name: 'edit.txt', exact: true })).toBeVisible();
  await composer.press('Enter');
  await expect(matches).toHaveCount(0);
  await expect(composer).toHaveValue(`${prompt} `);
  assert.equal(fixture.requests.length, 0);
  await filesButton.click();
  await file.click();
  const editPreview = files.getByRole('region', { name: 'edit.txt', exact: true });
  await expect(editPreview.locator('pre')).toHaveText('original');
  await expect(expandInspector).toBeVisible();
  await expandInspector.click();
  await expect(composer).toBeHidden();
  await expect(editPreview.locator('pre')).toHaveText('original');
  await file.press('Escape');
  await expect(composer).toBeVisible();
  await expect(file).toHaveAttribute('aria-pressed', 'true');
  await composer.press('Enter');
  await expandInspector.click();
  await expect(composer).toBeHidden();
  continueToApproval.resolve();
  await expect(composer).toBeVisible();
  await expect(expandInspector).toBeDisabled();
  await expect(coding.getByRole('textbox', { name: 'File name', exact: true })).toHaveValue('edit.txt');
  assert.equal(await readFile(join(root, 'edit.txt'), 'utf8'), 'original');
  const diff = coding.getByRole('region', { name: 'Proposed changes' });
  await expect(diff.locator('[data-edit-line="removed"]')).toContainText('original');
  await expect(diff.locator('[data-edit-line="added"]')).toContainText(proposed.trim());
  const card = coding.getByRole('form', { name: 'Write to the task worktree' });
  const reviewEdit = coding.getByRole('button', { name: 'Review requested edit', exact: true });
  await reviewEdit.press('Enter');
  await expect(card).toBeFocused();
  await expect(card.getByRole('group', { name: 'Write to the task worktree' })).toBeInViewport();
  assert.equal(await readFile(join(root, 'edit.txt'), 'utf8'), 'original');
  assert.ok(await card.evaluate(element => element.scrollWidth <= element.clientWidth));
  await coding.getByText('Edit proposed content', { exact: true }).click();
  await coding.getByRole('textbox', { name: 'File contents', exact: true }).fill(newText);
  await expect(diff.locator('[data-edit-line="added"]')).toContainText(newText.trim());
  await coding.getByRole('button', { name: 'Allow edit', exact: true }).click();
  await expect(reviewEdit).toHaveCount(0);
  const reply = coding.locator('[data-reply]');
  await expect(reply.getByRole('heading', { name: 'Updated' })).toBeVisible();
  await expect(reply.locator('pre code')).toContainText('Reviewed by the operator');
  await expect(reply.getByRole('link', { name: 'Details' })).toHaveAttribute('href', 'https://example.invalid/docs');
  await expect(reply.locator('img')).toHaveCount(0);
  assert.equal(await readFile(join(root, 'edit.txt'), 'utf8'), newText);
  assert.match((await git('diff', '--', 'edit.txt')).stdout, /^\+Reviewed by the operator/mu);
  await expect(coding.locator('[data-usage]')).toBeVisible();
  await expect(editPreview.locator('pre')).toHaveText(newText);
  await expect(file).toHaveAttribute('aria-pressed', 'true');
  await filesButton.click();
  const session = coding.getByRole('button', { name: prompt, exact: true });
  await expect(session).toHaveAttribute('aria-current', 'page');
  await composer.press('ControlOrMeta+k');
  const searchDialog = coding.getByRole('dialog', { name: 'Search sessions', exact: true });
  const search = searchDialog.getByRole('searchbox', { name: 'Search session titles', exact: true });
  const match = searchDialog.getByRole('button', { name: prompt, exact: true });
  await expect(search).toBeFocused();
  await search.fill('No matching title');
  await expect(match).toHaveCount(0);
  await search.fill('task file');
  await expect(match).toBeVisible();
  await search.press('Escape');
  await expect(searchDialog).toHaveCount(0);
  await expect(composer).toBeFocused();
  await coding.getByRole('button', { name: 'New', exact: true }).click();
  await expect(composer).toBeFocused();
  await session.click();
  const historyView = coding.getByRole('region', { name: 'Conversation history' });
  await expect(historyView).toContainText(prompt);
  await expect(historyView.getByRole('heading', { name: 'Updated' })).toBeVisible();

  await filesButton.focus();
  await filesButton.press('Enter');
  const fileSearch = files.getByRole('searchbox', { name: 'Find a file' });
  await expect(fileSearch).toBeFocused();
  const docs = files.getByRole('button', { name: 'docs', exact: true });
  const source = files.getByRole('button', { name: 'src', exact: true });
  const library = files.getByRole('button', { name: 'src/lib', exact: true });
  const sourceGuide = files.getByRole('button', { name: 'src/lib/guide.md', exact: true });
  await expect(source).toHaveAttribute('aria-expanded', 'false');
  await expect(sourceGuide).toHaveCount(0);
  await fileSearch.press('ArrowDown');
  await expect(docs).toBeFocused();
  await docs.press('ArrowUp');
  await expect(fileSearch).toBeFocused();
  await source.press('Enter');
  await expect(source).toHaveAttribute('aria-expanded', 'true');
  await source.press('ArrowDown');
  await expect(library).toBeFocused();
  await library.press('Enter');
  await sourceGuide.press('Enter');
  await expect(files.locator('pre')).toHaveText('Source guide');
  const guide = join(root, 'src', 'lib', 'guide.md');
  await writeFile(guide, 'Latest source guide\n');
  await files.getByRole('button', { name: 'Refresh files', exact: true }).click();
  await expect(files.locator('pre')).toHaveText('Latest source guide');
  await expect(sourceGuide).toHaveAttribute('aria-pressed', 'true');
  await expect(library).toHaveAttribute('aria-expanded', 'true');
  await writeFile(guide, 'Source guide\n');
  await fileSearch.fill('docs/guide');
  await expect(sourceGuide).toHaveCount(0);
  await fileSearch.press('ArrowDown');
  const docsGuide = files.getByRole('button', { name: 'docs/guide.md', exact: true });
  await expect(docsGuide).toBeFocused();
  await docsGuide.press('Enter');
  await expect(files.locator('pre')).toHaveText('Project guide');
  await fileSearch.fill('');
  await expect(source).toHaveAttribute('aria-expanded', 'true');
  await files.getByRole('button', { name: 'Collapse all folders', exact: true }).click();
  await expect(source).toHaveAttribute('aria-expanded', 'false');
  await expect(sourceGuide).toHaveCount(0);
  await fileSearch.fill('does not exist');
  await expect(files.getByText('No matching files', { exact: true })).toBeVisible();
  await fileSearch.fill('EDIT.TXT');
  await fileSearch.press('Tab');
  await expect(file).toBeFocused();
  await file.press('Enter');
  await expect(files.locator('pre')).toHaveText(newText);
  assert.ok(await files.evaluate(element => element.scrollWidth <= element.clientWidth));
  await file.press('Escape');
  await expect(files).toHaveCount(0);
  await expect(filesButton).toBeFocused();

  await coding.getByRole('button', { name: 'Changes', exact: true }).click();
  const changes = coding.getByRole('region', { name: 'Working tree changes' });
  await changes.getByRole('button', { name: /edit\.txt/u }).click();
  await expect(changes.locator('[data-edit-line="removed"]')).toContainText('original');
  await expect(changes.locator('[data-edit-line="added"]')).toContainText(newText.trim());
  await expandInspector.press('Enter');
  await expect(composer).toBeHidden();
  await expect(changes.locator('[data-edit-line="added"]')).toContainText(newText.trim());
  await coding.getByRole('button', { name: 'Return to split view', exact: true }).press('Enter');
  await expect(composer).toBeVisible();
  const finalText = `${newText.trim()} and ready to share\n`;
  await writeFile(join(root, 'edit.txt'), finalText);
  await changes.getByRole('button', { name: 'Refresh changes', exact: true }).click();
  await expect(changes.getByRole('button', { name: /edit\.txt/u })).toHaveAttribute('aria-pressed', 'true');
  await expect(changes.locator('[data-edit-line="added"] code')).toHaveText(finalText.trim());
  const openLocalFile = 'Open local file in Aiao Code';
  await expect(changes.getByRole('group', { name: 'Preview and checkout versions' })).toContainText(
    'Remote commit integrated'
  );
  await changes.getByRole('button', { name: openLocalFile }).click();
  const workbench = win('vscode').frameLocator('iframe');
  const edit = workbench.locator('[data-editor-path="edit.txt"] .cm-content:visible');
  await expect(edit).toHaveText('original', { timeout: 60_000 });
  await workbench.locator('[data-tree-path="README.md"]').click();
  const readme = workbench.locator('[data-editor-path="README.md"] .cm-content:visible');
  await expect(readme).toHaveText('# Overlay Local');
  await readme.press('ControlOrMeta+a');
  await page.keyboard.type('unsaved desktop draft');
  await expect(workbench.getByRole('tab', { name: 'README.md •' })).toBeVisible();
  await launch('cladue');

  const remoteHead = await commit('edit.txt', 'Update task file');
  assert.notEqual((await upstream('rev-parse', `refs/heads/${taskBranch}`)).trim(), remoteHead);
  await workspace.click();
  const pullHost = coding.getByRole('button', { name: 'Pull host commit into this desktop project', exact: true });
  await expect(workspacePanel.locator('.repo-identity code')).toHaveAttribute('title', remoteHead);
  await pullHost.click();
  await expect(
    workspacePanel.getByText('Push the checked-out host commit to GitHub before pulling it here.')
  ).toBeVisible();
  await closeWorkspace.click();
  await expect(changes).toBeVisible();
  await publish();
  assert.equal((await upstream('rev-parse', `refs/heads/${taskBranch}`)).trim(), remoteHead);
  await changes.getByRole('button', { name: 'Refresh changes', exact: true }).click();
  await expect(changes.getByText('No uncommitted changes', { exact: true })).toBeVisible();
  await expect(changes.getByRole('heading', { name: 'edit.txt', exact: true })).toHaveCount(0);
  await workspace.click();
  await expect(workspacePanel.locator('.repo-identity code')).toHaveAttribute('title', remoteHead);
  await expect(checkoutStatus.getByText('Remote commit differs from the last integrated version')).toBeVisible();
  await expect(checkoutStatus.locator('code').last()).toHaveAttribute('title', remoteBase);
  await closeWorkspace.click();
  await filesButton.click();
  await file.click();
  const versions = files.getByRole('group', { name: 'Preview and checkout versions' });
  await expect(versions.getByText('Remote commit differs from the last integrated version')).toBeVisible();
  await versions.getByText('Remote commit differs from the last integrated version').click();
  await expect(
    versions.getByText('Preview uses the remote working tree. Aiao Code opens the local checkout.')
  ).toBeVisible();
  await expect(versions.locator('code').first()).toHaveAttribute('title', remoteHead);
  await expect(versions.locator('code').last()).toHaveAttribute('title', remoteBase);
  await workspace.click();
  await pullHost.click();
  await expect(workspacePanel.getByText('The desktop integrated the selected host commit.')).toBeVisible();
  await closeWorkspace.click();
  await expect(files).toBeVisible();
  await file.click();
  await versions.locator('summary').click();
  await expect(versions.getByText('Remote commit integrated', { exact: true })).toBeVisible();
  await expect(versions.locator('code').last()).toHaveAttribute('title', remoteHead);
  await expect(versions.getByRole('button', { name: 'Open GitHub Desktop', exact: true })).toHaveCount(0);
  await files.getByRole('button', { name: openLocalFile }).click();
  await expect(edit).toHaveText(finalText.trim());
  await launch('cladue');
  await files.getByRole('button', { name: 'README.md', exact: true }).click();
  await files.getByRole('button', { name: openLocalFile }).click();
  await expect(readme).toHaveText('unsaved desktop draft');
  await expect(page.locator('.win[data-app="vscode"]')).toHaveCount(1);
  const { head, blobs } = await workbench.locator('body').evaluate(() => {
    const { backend, state } = window.workbench.session;
    return backend.readHead(state.projectId, ['edit.txt']);
  });
  assert.match(head, /^[a-f0-9]{40}$/u);
  assert.notEqual(head, localBase);
  assert.equal(blobs['edit.txt'], createHash('sha256').update(finalText).digest('hex'));
  console.log('cladue Git handoff:', JSON.stringify({ remoteHead, localBase, localHead: head }));
});
