import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GITHUB_RESPONSE_CACHE_LIMITS, GitHubApiError, createGitHubApi } from './github-api.js';

function jsonResponse(body: unknown, init: { status?: number; headers?: Record<string, string> } = {}): Response {
  return new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: { 'Content-Type': 'application/json', ...init.headers }
  });
}

function textResponse(body: string, init: { status?: number; headers?: Record<string, string> } = {}): Response {
  return new Response(body, { status: init.status ?? 200, headers: init.headers });
}

type FetchMock = ReturnType<typeof vi.fn> & typeof fetch;

describe('GitHub API client', () => {
  let fetchMock: FetchMock;
  let api: ReturnType<typeof createGitHubApi>;

  beforeEach(() => {
    fetchMock = vi.fn() as FetchMock;
    api = createGitHubApi({ getToken: async () => null, fetchFn: fetchMock });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function calledUrl(callIndex = 0): { url: string; init: RequestInit } {
    const [url, init] = fetchMock.mock.calls[callIndex] as [string, RequestInit];
    return { url, init: init ?? {} };
  }

  it('sends required headers and Bearer token on every request', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ login: 'octo', avatar_url: 'https://a.example/a.png' }));
    const tokenApi = createGitHubApi({ getToken: async () => 'token-1', fetchFn: fetchMock });
    await tokenApi.getAuthenticatedUser();
    const { url, init } = calledUrl();
    expect(url).toBe('https://api.github.com/user');
    expect(init.headers).toMatchObject({
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      Authorization: 'Bearer token-1',
      'User-Agent': 'aiao-vscode'
    });
  });

  it('publishes a new ref with a create-only request', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ ref: 'refs/heads/topic' }, { status: 201 }));
    await api.createRef('octo', 'repo', 'topic', 'first');
    const { url, init } = calledUrl();
    expect(url).toBe('https://api.github.com/repos/octo/repo/git/refs');
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual({ ref: 'refs/heads/topic', sha: 'first' });
  });

  it('creates a root commit with the contents API and detects a racing initial push', async () => {
    const commit = { sha: 'head', tree: { sha: 'tree' }, parents: [] };
    fetchMock.mockResolvedValueOnce(jsonResponse({ commit }, { status: 201 }));
    const initial = () =>
      api.createInitialFile('octo', 'repo', 'main', 'src/a b.bin', new Uint8Array([0, 255]), 'first');
    await expect(initial()).resolves.toEqual({ head: 'head', tree: 'tree' });
    const { url, init } = calledUrl();
    expect(url).toBe('https://api.github.com/repos/octo/repo/contents/src/a%20b.bin');
    expect(JSON.parse(String(init.body))).toEqual({ branch: 'main', content: 'AP8=', message: 'first' });
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ commit: { ...commit, parents: [{ sha: 'race' }] } }, { status: 201 })
    );
    await expect(initial()).rejects.toMatchObject({ code: 'conflict' });
  });

  it('parses the authenticated user', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ login: 'octo', avatar_url: 'https://a.example/a.png' }));
    await expect(api.getAuthenticatedUser()).resolves.toEqual({ login: 'octo', avatarUrl: 'https://a.example/a.png' });
  });

  it('maps HTTP failures to typed errors', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ message: 'Bad credentials' }, { status: 401 }));
    await expect(api.getAuthenticatedUser()).rejects.toMatchObject({ code: 'auth_required', status: 401 });

    fetchMock.mockResolvedValueOnce(jsonResponse({ message: 'Not Found' }, { status: 404 }));
    await expect(api.getRepository('octo', 'missing')).rejects.toMatchObject({ code: 'not_found', status: 404 });

    fetchMock.mockResolvedValueOnce(jsonResponse({ message: 'Forbidden' }, { status: 403 }));
    await expect(api.getRepository('octo', 'blocked')).rejects.toMatchObject({ code: 'forbidden', status: 403 });

    fetchMock.mockResolvedValueOnce(jsonResponse({ message: 'Reference update failed' }, { status: 422 }));
    await expect(api.updateRef('octo', 'r', 'heads/main', 'sha-1')).rejects.toMatchObject({
      code: 'conflict',
      status: 422
    });

    fetchMock.mockResolvedValueOnce(jsonResponse({ message: 'Conflict' }, { status: 409 }));
    await expect(api.updateRef('octo', 'r', 'heads/main', 'sha-1')).rejects.toMatchObject({
      code: 'conflict',
      status: 409
    });

    fetchMock.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await expect(api.getAuthenticatedUser()).rejects.toMatchObject({ code: 'network_failed' });
  });

  it('reports the rejected token when GitHub answers 401', async () => {
    const onUnauthorized = vi.fn();
    const tokenApi = createGitHubApi({ getToken: async () => 'token-1', fetchFn: fetchMock, onUnauthorized });
    fetchMock.mockResolvedValueOnce(jsonResponse({ message: 'Bad credentials' }, { status: 401 }));

    await expect(tokenApi.getAuthenticatedUser()).rejects.toMatchObject({ code: 'auth_required' });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
    expect(onUnauthorized).toHaveBeenCalledWith('token-1');
  });

  it('does not report other failures and keeps the original 401 when cleanup throws', async () => {
    const onUnauthorized = vi.fn();
    const tokenApi = createGitHubApi({ getToken: async () => 'token-1', fetchFn: fetchMock, onUnauthorized });
    fetchMock.mockResolvedValueOnce(jsonResponse({ message: 'Not Found' }, { status: 404 }));
    await expect(tokenApi.getRepository('octo', 'missing')).rejects.toMatchObject({ code: 'not_found' });
    expect(onUnauthorized).not.toHaveBeenCalled();

    fetchMock.mockResolvedValueOnce(jsonResponse({ message: 'Bad credentials' }, { status: 401 }));
    const failing = createGitHubApi({
      getToken: async () => 'token-1',
      fetchFn: fetchMock,
      onUnauthorized: () => Promise.reject(new Error('storage failed'))
    });
    await expect(failing.getAuthenticatedUser()).rejects.toMatchObject({ code: 'auth_required' });
  });

  it('treats 403 with exhausted quota as rate_limited and tracks quota headers', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        { message: 'API rate limit exceeded' },
        {
          status: 403,
          headers: { 'x-ratelimit-remaining': '0', 'x-ratelimit-limit': '60', 'x-ratelimit-reset': '1700000000' }
        }
      )
    );
    await expect(api.getAuthenticatedUser()).rejects.toMatchObject({ code: 'rate_limited' });
    expect(api.quota()).toEqual({ remaining: 0, limit: 60, resetAt: 1_700_000_000 });

    fetchMock.mockResolvedValueOnce(jsonResponse({ login: 'octo' }, { headers: { 'x-ratelimit-remaining': '59' } }));
    await api.getAuthenticatedUser();
    expect(api.quota().remaining).toBe(59);
  });

  it('reuses cached responses via ETag and serves 304 from cache', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ login: 'octo' }, { headers: { ETag: '"etag-1"' } }));
    await expect(api.getAuthenticatedUser()).resolves.toEqual({ login: 'octo', avatarUrl: null });

    fetchMock.mockResolvedValueOnce(new Response(null, { status: 304 }));
    await expect(api.getAuthenticatedUser()).resolves.toEqual({ login: 'octo', avatarUrl: null });

    const second = calledUrl(1);
    expect(second.init.headers).toMatchObject({ 'If-None-Match': '"etag-1"' });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('does not reuse an ETag cache entry across GitHub identities', async () => {
    let token: string | null = 'token-a';
    const tokenApi = createGitHubApi({ getToken: async () => token, fetchFn: fetchMock });
    fetchMock.mockResolvedValueOnce(jsonResponse({ login: 'account-a' }, { headers: { ETag: '"etag-a"' } }));
    await expect(tokenApi.getAuthenticatedUser()).resolves.toMatchObject({ login: 'account-a' });

    token = 'token-b';
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 304 }));
    await expect(tokenApi.getAuthenticatedUser()).rejects.toMatchObject({ code: 'invalid_response' });
    expect(calledUrl(1).init.headers).not.toHaveProperty('If-None-Match');
    expect(calledUrl(1).init.headers).toMatchObject({ Authorization: 'Bearer token-b' });
  });

  it('searches repositories with fork:true and parses summaries', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse({
        items: [
          {
            full_name: 'octo/hello',
            description: 'demo',
            stargazers_count: 12,
            clone_url: 'https://github.com/octo/hello.git',
            private: false
          }
        ]
      })
    );
    await expect(api.searchRepositories('hello')).resolves.toEqual([
      {
        fullName: 'octo/hello',
        description: 'demo',
        stars: 12,
        cloneUrl: 'https://github.com/octo/hello.git',
        isPrivate: false
      }
    ]);
    expect(calledUrl().url).toBe(
      'https://api.github.com/search/repositories?q=hello+fork%3Atrue&sort=stars&per_page=30'
    );
  });

  it('rejects malformed repository, branch and commit responses', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ owner: { login: 'octo' }, default_branch: 'main', private: 'false' })
    );
    await expect(api.getRepository('octo', 'one')).rejects.toMatchObject({ code: 'invalid_response' });

    fetchMock.mockResolvedValueOnce(jsonResponse([{ name: 'main', commit: { sha: 42 } }]));
    await expect(api.listBranches('octo', 'one')).rejects.toMatchObject({ code: 'invalid_response' });

    fetchMock.mockResolvedValueOnce(jsonResponse([{ sha: 'commit-1', commit: { message: null } }]));
    await expect(api.listCommits('octo', 'one', 'main')).rejects.toMatchObject({ code: 'invalid_response' });
  });

  it('follows Link rel=next pagination for my repositories and branches', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse([{ full_name: 'octo/one', clone_url: 'https://github.com/octo/one.git', private: false }], {
        headers: { Link: '<https://api.github.com/user/repos?page=2>; rel="next"' }
      })
    );
    fetchMock.mockResolvedValueOnce(
      jsonResponse([{ full_name: 'octo/two', clone_url: 'https://github.com/octo/two.git', private: true }])
    );
    const repos = await api.listMyRepositories();
    expect(repos.map(repo => repo.fullName)).toEqual(['octo/one', 'octo/two']);
    expect(calledUrl(0).url).toBe('https://api.github.com/user/repos?sort=updated&per_page=100&page=1');
    expect(calledUrl(1).url).toBe('https://api.github.com/user/repos?page=2');

    fetchMock.mockResolvedValueOnce(
      jsonResponse([{ name: 'main', commit: { sha: 'sha-main' } }], {
        headers: { Link: '<https://api.github.com/repos/octo/one/branches?page=2>; rel="next"' }
      })
    );
    fetchMock.mockResolvedValueOnce(jsonResponse([{ name: 'develop', commit: { sha: 'sha-develop' } }]));
    await expect(api.listBranches('octo', 'one')).resolves.toEqual([
      { name: 'main', sha: 'sha-main' },
      { name: 'develop', sha: 'sha-develop' }
    ]);
    expect(calledUrl(3).url).toBe('https://api.github.com/repos/octo/one/branches?page=2');
  });

  it('preserves the configured API base path and follows absolute pagination links', async () => {
    const custom = createGitHubApi({
      getToken: async () => 'test-token',
      apiBase: 'https://github.example/api/v3/',
      fetchFn: fetchMock
    });
    fetchMock.mockResolvedValueOnce(
      jsonResponse([], { headers: { Link: '<https://github.example/api/v3/user/repos?page=2>; rel="next"' } })
    );
    fetchMock.mockResolvedValueOnce(jsonResponse([]));

    await expect(custom.listMyRepositories()).resolves.toEqual([]);

    expect(calledUrl(0).url).toBe('https://github.example/api/v3/user/repos?sort=updated&per_page=100&page=1');
    expect(calledUrl(1).url).toBe('https://github.example/api/v3/user/repos?page=2');
    expect(calledUrl(1).init.headers).toMatchObject({ Authorization: 'Bearer test-token' });
  });

  it('walks truncated trees by fetching subtree trees and merges blob paths', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        sha: 'root-sha',
        truncated: true,
        tree: [
          { path: 'a.ts', mode: '100644', type: 'blob', sha: 'blob-a' },
          { path: 'sub', mode: '040000', type: 'tree', sha: 'tree-sub' }
        ]
      })
    );
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        sha: 'tree-sub',
        truncated: false,
        tree: [{ path: 'b.ts', mode: '100755', type: 'blob', sha: 'blob-b' }]
      })
    );
    await expect(api.getTreeFiles('octo', 'one', 'root-sha')).resolves.toEqual([
      { path: 'a.ts', sha: 'blob-a', mode: '100644' },
      { path: 'sub/b.ts', sha: 'blob-b', mode: '100755' }
    ]);
    expect(calledUrl(1).url).toContain('/git/trees/tree-sub');
  });

  it('rejects duplicate blob paths even when the metadata is identical', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        truncated: false,
        tree: [
          { path: 'same.ts', type: 'blob', sha: 'blob-same', mode: '100644' },
          { path: 'same.ts', type: 'blob', sha: 'blob-same', mode: '100644' }
        ]
      })
    );

    await expect(api.getTreeFiles('octo', 'one', 'root-sha')).rejects.toMatchObject({ code: 'invalid_response' });
  });

  it('rejects truncated child trees instead of importing an incomplete repository', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        truncated: true,
        tree: [{ path: 'sub', type: 'tree', sha: 'tree-sub' }]
      })
    );
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        truncated: true,
        tree: [{ path: 'nested.ts', type: 'blob', sha: 'blob-nested' }]
      })
    );

    await expect(api.getTreeFiles('octo', 'one', 'root-sha')).rejects.toMatchObject({ code: 'resource_limit' });
  });

  it('keeps identical subtree SHAs under each directory path', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        truncated: true,
        tree: [
          { path: 'src', type: 'tree', sha: 'tree-shared' },
          { path: 'lib', type: 'tree', sha: 'tree-shared' }
        ]
      })
    );
    fetchMock.mockResolvedValueOnce(
      jsonResponse(
        { tree: [{ path: 'a.ts', type: 'blob', sha: 'blob-a', mode: '100644' }] },
        { headers: { ETag: '"tree-shared"' } }
      )
    );
    fetchMock.mockResolvedValueOnce(new Response(null, { status: 304 }));

    await expect(api.getTreeFiles('octo', 'one', 'root-sha')).resolves.toEqual([
      { path: 'lib/a.ts', sha: 'blob-a', mode: '100644' },
      { path: 'src/a.ts', sha: 'blob-a', mode: '100644' }
    ]);
  });

  it('uses a complete recursive tree without refetching subtrees', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({
        sha: 'root-sha',
        truncated: false,
        tree: [
          { path: 'src/a.ts', mode: '100644', type: 'blob', sha: 'blob-a' },
          { path: 'src', mode: '040000', type: 'tree', sha: 'tree-src' }
        ]
      })
    );
    await expect(api.getTreeFiles('octo', 'one', 'root-sha')).resolves.toEqual([
      { path: 'src/a.ts', sha: 'blob-a', mode: '100644' }
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('decodes base64 file contents including embedded newlines', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ content: 'aGVs\nbG8=\n', encoding: 'base64', type: 'file' }));
    await expect(api.getFileContents('octo', 'one', 'src/a.ts', 'main')).resolves.toEqual(
      new Uint8Array([104, 101, 108, 108, 111])
    );
  });

  it('reads blob contents through the Git database API', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ content: 'aGVsbG8=', encoding: 'base64', sha: 'blob-a' }));
    await expect(api.getBlobContents('octo', 'one', 'blob-a')).resolves.toEqual(
      new Uint8Array([104, 101, 108, 108, 111])
    );
    expect(calledUrl().url).toBe('https://api.github.com/repos/octo/one/git/blobs/blob-a');
  });

  it('rejects Contents responses without inline content instead of returning an empty file', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ content: '', encoding: 'none', type: 'file' }));
    await expect(api.getFileContents('octo', 'one', 'large.bin', 'main')).rejects.toMatchObject({
      code: 'invalid_response'
    });
  });

  it('builds git database requests with inline content, blob sha and deletion entries', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ sha: 'new-tree' }));
    const treeSha = await api.createTree('octo', 'one', 'base-tree', [
      { path: 'a.ts', mode: '100644', content: 'hello' },
      { path: 'logo.png', mode: '100644', sha: 'blob-logo' },
      { path: 'gone.ts', sha: null }
    ]);
    expect(treeSha).toBe('new-tree');
    const { init } = calledUrl();
    expect(JSON.parse(String(init.body))).toEqual({
      base_tree: 'base-tree',
      tree: [
        { path: 'a.ts', mode: '100644', type: 'blob', content: 'hello' },
        { path: 'logo.png', mode: '100644', type: 'blob', sha: 'blob-logo' },
        { path: 'gone.ts', sha: null }
      ]
    });

    fetchMock.mockResolvedValueOnce(jsonResponse({ sha: 'blob-new' }));
    await expect(api.createBlob('octo', 'one', new Uint8Array([0, 255, 1]))).resolves.toBe('blob-new');
    expect(JSON.parse(String(calledUrl(1).init.body))).toEqual({ content: 'AP8B', encoding: 'base64' });

    fetchMock.mockResolvedValueOnce(jsonResponse({ sha: 'commit-1' }));
    await expect(api.createCommit('octo', 'one', 'msg', 'new-tree', ['head-sha'])).resolves.toBe('commit-1');
    expect(JSON.parse(String(calledUrl(2).init.body))).toEqual({
      message: 'msg',
      tree: 'new-tree',
      parents: ['head-sha']
    });
  });

  it('updates refs with optional force and lists commits', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ ref: 'refs/heads/main' }));
    await api.updateRef('octo', 'one', 'heads/main', 'new-sha');
    expect(calledUrl().url).toContain('/git/refs/heads/main');
    fetchMock.mockResolvedValueOnce(jsonResponse({ ref: 'refs/heads/main' }));
    await api.updateRef('octo', 'one', 'heads/main', 'new-sha', true);
    expect(JSON.parse(String(calledUrl(1).init.body))).toEqual({ sha: 'new-sha', force: true });

    fetchMock.mockResolvedValueOnce(
      jsonResponse([
        { sha: 'c-2', commit: { message: 'second' } },
        { sha: 'c-1', commit: { message: 'first' } }
      ])
    );
    await expect(api.listCommits('octo', 'one', 'main')).resolves.toEqual([
      { oid: 'c-2', message: 'second' },
      { oid: 'c-1', message: 'first' }
    ]);
  });

  it('encodes every ref path segment when updating a branch with URL characters', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ ref: 'refs/heads/feature#hash' }));
    await api.updateRef('octo', 'one', 'heads/feature#hash', 'new-sha');
    expect(calledUrl().url).toContain('/git/refs/heads/feature%23hash');
  });

  it('creates a repository for the authenticated user', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ full_name: 'octo/new-repo', clone_url: 'https://github.com/octo/new-repo.git', private: true })
    );
    await expect(api.createRepository('new-repo', true)).resolves.toMatchObject({
      fullName: 'octo/new-repo',
      isPrivate: true
    });
    const { url, init } = calledUrl();
    expect(url).toBe('https://api.github.com/user/repos');
    expect(init.method).toBe('POST');
    expect(JSON.parse(String(init.body))).toEqual({ name: 'new-repo', private: true });
  });

  it('fetches zipballs with the raw accept header', async () => {
    fetchMock.mockResolvedValue(textResponse('zip-bytes', { headers: { 'Content-Type': 'application/zip' } }));
    const bytes = await api.getZipball('octo', 'one', 'main');
    expect(new TextDecoder().decode(bytes)).toBe('zip-bytes');
    const { init } = calledUrl();
    expect(init.headers).toMatchObject({ Accept: 'application/vnd.github+raw' });
  });

  it('stops reading a zipball when the response exceeds the requested limit', async () => {
    fetchMock.mockResolvedValue(textResponse('zip-bytes'));
    await expect(api.getZipball('octo', 'one', 'main', 4)).rejects.toMatchObject({ code: 'resource_limit' });
  });

  it('rejects malformed responses with invalid_response', async () => {
    fetchMock.mockResolvedValue(jsonResponse('not-an-object'));
    const pending = api.getAuthenticatedUser();
    await expect(pending).rejects.toBeInstanceOf(GitHubApiError);
    await expect(pending).rejects.toMatchObject({ code: 'invalid_response' });
  });

  describe('ETag 缓存有上限（长会话不无界增长）', () => {
    const blob = (sha: string, content = 'x'): Response =>
      jsonResponse({ content: btoa(content), encoding: 'base64' }, { headers: { ETag: `"${sha}"` } });
    const read = async (sha: string, response: Response): Promise<RequestInit> => {
      fetchMock.mockResolvedValueOnce(response);
      await api.getBlobContents('octo', 'repo', sha);
      return calledUrl(fetchMock.mock.calls.length - 1).init;
    };

    it('条目数超出时淘汰最久没用到的条目，刚用过的留下', async () => {
      const { entries } = GITHUB_RESPONSE_CACHE_LIMITS;
      for (let index = 0; index < entries; index++) await read(`sha-${index}`, blob(`sha-${index}`));
      expect((await read('sha-0', new Response(null, { status: 304 }))).headers).toMatchObject({
        'If-None-Match': '"sha-0"'
      });
      await read('sha-new', blob('sha-new'));

      expect((await read('sha-1', blob('sha-1'))).headers).not.toHaveProperty('If-None-Match');
      expect((await read('sha-0', new Response(null, { status: 304 }))).headers).toMatchObject({
        'If-None-Match': '"sha-0"'
      });
      expect((await read('sha-new', new Response(null, { status: 304 }))).headers).toMatchObject({
        'If-None-Match': '"sha-new"'
      });
    });

    it('正文总量超出上限时从最旧的淘汰；单个超过上限的响应不进缓存', async () => {
      const half = 'a'.repeat(Math.ceil((GITHUB_RESPONSE_CACHE_LIMITS.chars * 3) / 8));
      await read('large-1', blob('large-1', half));
      await read('large-2', blob('large-2', half));
      expect((await read('large-1', blob('large-1', half))).headers).not.toHaveProperty('If-None-Match');
      expect((await read('large-1', new Response(null, { status: 304 }))).headers).toMatchObject({
        'If-None-Match': '"large-1"'
      });

      const huge = 'b'.repeat(GITHUB_RESPONSE_CACHE_LIMITS.chars);
      await read('huge', blob('huge', huge));
      expect((await read('huge', blob('huge', 'b'))).headers).not.toHaveProperty('If-None-Match');
    });
  });

  it('clears the cache', async () => {
    fetchMock.mockResolvedValueOnce(jsonResponse({ login: 'octo' }, { headers: { ETag: '"e"' } }));
    await api.getAuthenticatedUser();
    api.clearCache();
    fetchMock.mockResolvedValueOnce(jsonResponse({ login: 'octo' }));
    await api.getAuthenticatedUser();
    expect(calledUrl(1).init.headers).not.toMatchObject({ 'If-None-Match': '"e"' });
  });
});
