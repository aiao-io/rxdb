import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);

async function readObject(command, path, branch) {
  if (path === '') return { owner: { login: 'example' }, default_branch: branch, private: false };
  if (path === `/branches/${branch}`)
    return { name: branch, commit: { sha: (await command('rev-parse', `refs/heads/${branch}`)).trim() } };
  const match = /^\/(commits|git\/trees|git\/blobs)\/([a-f0-9]{40})$/u.exec(path);
  assert.ok(match, `Unexpected fixture path ${path}`);
  const [, kind, sha] = match;
  if (kind === 'commits') {
    const [tree, parents, message] = (await command('show', '-s', '--format=%T%n%P%n%s', sha)).trimEnd().split('\n');
    return {
      sha,
      commit: { tree: { sha: tree }, message },
      parents: parents
        .split(' ')
        .filter(Boolean)
        .map(sha => ({ sha }))
    };
  }
  if (kind === 'git/blobs')
    return { sha, encoding: 'base64', content: (await command('cat-file', 'blob', sha)).toString('base64') };
  const entries = (await command('ls-tree', '-r', '-z', sha)).split('\0').filter(Boolean);
  return {
    sha,
    truncated: false,
    tree: entries.map(entry => {
      const separator = entry.indexOf('\t');
      const [mode, type, sha] = entry.slice(0, separator).split(' ');
      return { mode, type, sha, path: entry.slice(separator + 1) };
    })
  };
}

async function storeObject(directory, method, path, body, ref) {
  async function write(args, input) {
    const command = run('git', [
      '--git-dir',
      directory,
      '-c',
      'user.name=Desktop fixture',
      '-c',
      'user.email=test@example.invalid',
      ...args
    ]);
    command.child.stdin.end(input);
    return (await command).stdout.trim();
  }
  const oid = value => assert.match(value, /^[a-f0-9]{40}$/u);
  if (method === 'POST' && path === '/git/trees') {
    oid(body.base_tree);
    const base = await write(['ls-tree', body.base_tree]);
    const entries = new Map(
      base
        .split('\n')
        .filter(Boolean)
        .map(line => [line.split('\t')[1], line])
    );
    for (const item of body.tree) {
      assert.match(item.path, /^[a-zA-Z0-9_.-]+$/u);
      if (item.sha === null) {
        entries.delete(item.path);
        continue;
      }
      assert.equal(item.mode, '100644');
      assert.equal(typeof item.content, 'string');
      const blob = await write(['hash-object', '-w', '--stdin'], item.content);
      entries.set(item.path, `100644 blob ${blob}\t${item.path}`);
    }
    return { sha: await write(['mktree'], [...entries.values()].join('\n') + '\n') };
  }
  if (method === 'POST' && path === '/git/commits') {
    oid(body.tree);
    assert.equal(body.parents.length, 1);
    oid(body.parents[0]);
    return { sha: await write(['commit-tree', body.tree, '-p', body.parents[0]], body.message) };
  }
  assert.equal(method, 'PATCH');
  assert.equal(path, `/git/${ref}`);
  oid(body.sha);
  const parent = await write(['rev-parse', `${body.sha}^`]);
  await write(['update-ref', ref, body.sha, parent]);
  return { ref, object: { sha: body.sha } };
}

export async function githubUpstream(t, page, git, { repository = 'example/notebook', branch = 'main' } = {}) {
  const bare = await mkdtemp(join(tmpdir(), 'adesk-upstream-'));
  t.after(() => rm(bare, { recursive: true, force: true }));
  await run('git', ['init', '--bare', '-b', branch, bare]);
  const ref = `refs/heads/${branch}`;
  const apiPath = `/repos/${repository}`;
  const upstream = async (...args) => (await run('git', ['--git-dir', bare, ...args])).stdout;
  const publish = () => git('push', bare, `HEAD:${ref}`);
  const paths = [];
  await page.route(`https://api.github.com${apiPath}**`, async route => {
    const request = route.request();
    const headers = {
      'Access-Control-Allow-Origin': new URL(page.url()).origin,
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'accept, authorization, x-github-api-version, content-type'
    };
    if (request.method() === 'OPTIONS') return route.fulfill({ status: 204, headers });
    const path = decodeURIComponent(new URL(request.url()).pathname.slice(apiPath.length));
    paths.push(path);
    if (request.method() !== 'GET') {
      const json = await storeObject(bare, request.method(), path, request.postDataJSON(), ref);
      return route.fulfill({ headers, json });
    }
    const json = await readObject(
      async (...args) => {
        const { stdout } = await run('git', ['--git-dir', bare, ...args], {
          encoding: args[0] === 'cat-file' ? 'buffer' : 'utf8'
        });
        return stdout;
      },
      path,
      branch
    );
    await route.fulfill({ headers, json });
  });
  return { bare, upstream, publish, paths };
}
