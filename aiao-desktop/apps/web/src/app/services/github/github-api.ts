import { GIT_WORKBENCH_LIMITS } from '../git/git-protocol.js';

import {
  GitHubApiError,
  GitHubBranch,
  GitHubCommitInfo,
  GitHubCommitSummary,
  GitHubQuota,
  GitHubRepo,
  GitHubRepoSummary,
  GitHubTreeEntry,
  GitHubUser
} from './github-types.js';

export { GitHubApiError } from './github-types.js';

/** git database API 的树条目：内联内容、既有 blob 或删除（sha 为 null）。 */
export interface GitHubTreeItem {
  readonly path: string;
  readonly mode?: string;
  readonly content?: string;
  readonly sha?: string | null;
}

export interface GitHubApiOptions {
  readonly getToken: () => Promise<string | null>;
  readonly apiBase?: string;
  readonly fetchFn?: typeof fetch;
  readonly userAgent?: string;
  /**
   * GitHub 以 401 拒绝本次请求时回调，参数是这次请求实际带上的 token（匿名为 null）。
   * 调用方据此清除已经失效的登录会话；清理失败不影响原始 401 错误。
   */
  readonly onUnauthorized?: (token: string | null) => void | Promise<void>;
}

export interface GitHubApi {
  getAuthenticatedUser(signal?: AbortSignal): Promise<GitHubUser>;
  searchRepositories(query: string, perPage?: number): Promise<readonly GitHubRepoSummary[]>;
  listMyRepositories(perPage?: number): Promise<readonly GitHubRepoSummary[]>;
  getRepository(owner: string, repo: string): Promise<GitHubRepo>;
  listBranches(owner: string, repo: string, perPage?: number): Promise<readonly GitHubBranch[]>;
  getBranchSha(owner: string, repo: string, branch: string): Promise<string>;
  getTreeFiles(owner: string, repo: string, treeSha: string): Promise<readonly GitHubTreeEntry[]>;
  getFileContents(owner: string, repo: string, path: string, ref: string): Promise<Uint8Array>;
  getBlobContents(owner: string, repo: string, sha: string): Promise<Uint8Array>;
  listCommits(
    owner: string,
    repo: string,
    ref: string,
    perPage?: number,
    page?: number
  ): Promise<readonly GitHubCommitSummary[]>;
  getCommit(owner: string, repo: string, ref: string): Promise<GitHubCommitInfo>;
  createInitialFile(
    owner: string,
    repo: string,
    branch: string,
    path: string,
    bytes: Uint8Array,
    message: string
  ): Promise<{ head: string; tree: string }>;
  createBlob(owner: string, repo: string, bytes: Uint8Array): Promise<string>;
  createTree(owner: string, repo: string, baseTree: string | null, items: readonly GitHubTreeItem[]): Promise<string>;
  createCommit(owner: string, repo: string, message: string, tree: string, parents: readonly string[]): Promise<string>;
  createRef(owner: string, repo: string, branch: string, sha: string): Promise<void>;
  updateRef(owner: string, repo: string, ref: string, sha: string, force?: boolean): Promise<void>;
  createRepository(name: string, isPrivate: boolean): Promise<GitHubRepoSummary>;
  getZipball(owner: string, repo: string, ref: string, maxBytes?: number): Promise<Uint8Array>;
  quota(): GitHubQuota;
  clearCache(): void;
}

interface JsonRecord {
  [key: string]: unknown;
}

function requiredString(value: unknown, field: string): string {
  if (typeof value !== 'string' || !value) throw new GitHubApiError('invalid_response', `响应缺少有效的 ${field}`);
  return value;
}

function requiredBoolean(value: unknown, field: string): boolean {
  if (typeof value !== 'boolean') throw new GitHubApiError('invalid_response', `响应缺少有效的 ${field}`);
  return value;
}

function pathSegment(value: string, field: string): string {
  if (!/^[A-Za-z0-9._~-]{1,128}$/.test(value)) throw new GitHubApiError('invalid_response', `响应包含无效的 ${field}`);
  return encodeURIComponent(value);
}

/** 按 Link 头解析下一页地址；无下一页返回 null。 */
function nextPage(link: string | null): string | null {
  if (!link) return null;
  const match = /<([^>]+)>;\s*rel="next"/.exec(link);
  return match?.[1] ?? null;
}

function toBytes(json: JsonRecord): Uint8Array {
  const content = json['content'];
  const encoding = json['encoding'];
  if (encoding === 'none') {
    throw new GitHubApiError('invalid_response', '文件内容响应未内联 base64 数据');
  }
  if (encoding !== 'base64' || typeof content !== 'string') {
    throw new GitHubApiError('invalid_response', '文件内容响应缺少 base64 数据');
  }
  const clean = content.replace(/\s/g, '');
  let binary: string;
  try {
    binary = atob(clean);
  } catch (cause) {
    throw new GitHubApiError('invalid_response', '文件内容响应不是有效的 base64', undefined, { cause });
  }
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

/** 把字节编码为 base64（分块构造二进制字符串，避免大数组展开栈溢出）。 */
function toBase64(bytes: Uint8Array): string {
  const chunks: string[] = [];
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    chunks.push(String.fromCharCode(...bytes.subarray(offset, offset + 0x8000)));
  }
  return btoa(chunks.join(''));
}

async function tokenFingerprint(token: string | null): Promise<string> {
  if (!token) return 'anonymous';
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  return [...new Uint8Array(digest)].map(value => value.toString(16).padStart(2, '0')).join('');
}

async function readResponseBytes(response: Response, maxBytes = Number.POSITIVE_INFINITY): Promise<Uint8Array> {
  if (!response.body) {
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.byteLength > maxBytes) {
      throw new GitHubApiError('resource_limit', `响应超过 ${maxBytes} 字节上限`);
    }
    return bytes;
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > maxBytes) {
        await reader.cancel();
        throw new GitHubApiError('resource_limit', `响应超过 ${maxBytes} 字节上限`);
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return bytes;
}

function parseRepoSummary(json: JsonRecord): GitHubRepoSummary {
  const stars = json['stargazers_count'] ?? 0;
  if (typeof stars !== 'number' || !Number.isSafeInteger(stars) || stars < 0)
    throw new GitHubApiError('invalid_response', '仓库响应包含无效的 stargazers_count');
  return {
    fullName: requiredString(json['full_name'], 'full_name'),
    description: typeof json['description'] === 'string' ? json['description'] : null,
    stars,
    cloneUrl: requiredString(json['clone_url'], 'clone_url'),
    isPrivate: requiredBoolean(json['private'], 'private')
  };
}

/** ETag 响应缓存的上限：条目数与响应正文的字符总量，超出时先淘汰最久没用到的条目。 */
export const GITHUB_RESPONSE_CACHE_LIMITS = Object.freeze({ entries: 256, chars: 16 * 1024 * 1024 });

interface CachedResponse {
  readonly etag: string;
  readonly json: unknown;
  /** 响应正文的字符数，计入 {@link GITHUB_RESPONSE_CACHE_LIMITS.chars}。 */
  readonly size: number;
}

/** 按最近使用排序的 ETag 缓存（Map 的插入序即使用序）：长会话里浏览再多仓库也不超过上限。 */
function createResponseCache() {
  const entries = new Map<string, CachedResponse>();
  let chars = 0;
  const remove = (key: string): void => {
    const entry = entries.get(key);
    if (!entry) return;
    entries.delete(key);
    chars -= entry.size;
  };
  return {
    get(key: string): CachedResponse | undefined {
      const entry = entries.get(key);
      if (entry) {
        entries.delete(key);
        entries.set(key, entry);
      }
      return entry;
    },
    set(key: string, entry: CachedResponse): void {
      remove(key);
      if (entry.size > GITHUB_RESPONSE_CACHE_LIMITS.chars) return;
      entries.set(key, entry);
      chars += entry.size;
      for (const oldest of entries.keys()) {
        if (entries.size <= GITHUB_RESPONSE_CACHE_LIMITS.entries && chars <= GITHUB_RESPONSE_CACHE_LIMITS.chars) break;
        remove(oldest);
      }
    },
    clear(): void {
      entries.clear();
      chars = 0;
    }
  };
}

/** 创建针对 api.github.com 的 REST 客户端；token 由调用方按需提供，公开仓库可以匿名访问。 */
export function createGitHubApi(options: GitHubApiOptions): GitHubApi {
  const getToken = options.getToken;
  const apiBase = (options.apiBase ?? 'https://api.github.com').replace(/\/+$/, '');
  const fetchFn = options.fetchFn ?? fetch;
  const userAgent = options.userAgent ?? 'aiao-vscode';
  const cache = createResponseCache();
  let quotaState: GitHubQuota = { remaining: null, limit: null, resetAt: null };

  function trackQuota(response: Response): void {
    const remaining = response.headers.get('x-ratelimit-remaining');
    const limit = response.headers.get('x-ratelimit-limit');
    const reset = response.headers.get('x-ratelimit-reset');
    quotaState = {
      remaining: remaining === null ? quotaState.remaining : Number(remaining),
      limit: limit === null ? quotaState.limit : Number(limit),
      resetAt: reset === null ? quotaState.resetAt : Number(reset)
    };
  }

  async function readError(response: Response): Promise<GitHubApiError> {
    let detail = '';
    try {
      const json = (await response.json()) as JsonRecord;
      if (typeof json['message'] === 'string') detail = json['message'];
    } catch {
      // 响应体不是 JSON 时忽略详情
    }
    return new GitHubApiError(
      'invalid_response',
      `GitHub API 返回 ${response.status}${detail ? `：${detail}` : ''}`,
      response.status
    );
  }

  async function httpError(response: Response): Promise<GitHubApiError> {
    if (response.status === 401) {
      return new GitHubApiError('auth_required', '登录凭据无效或已过期', response.status);
    }
    if (response.status === 403) {
      if (response.headers.get('x-ratelimit-remaining') === '0') {
        return new GitHubApiError('rate_limited', 'GitHub 请求超出限额，请稍后重试', response.status);
      }
      return new GitHubApiError('forbidden', '没有执行该操作的权限', response.status);
    }
    if (response.status === 404) {
      return new GitHubApiError('not_found', '仓库不存在或无权访问', response.status);
    }
    if (response.status === 409 || response.status === 422) {
      return new GitHubApiError('conflict', '远端分支已被更新或内容冲突', response.status);
    }
    return readError(response);
  }

  /** 发起带统一头、token、限额记账与错误映射的请求；返回原始响应。 */
  async function requestRaw(
    url: string,
    init: RequestInit = {},
    cacheable = false
  ): Promise<{ response: Response; cacheKey: string | null }> {
    const token = await getToken();
    const cacheKey = cacheable ? `${await tokenFingerprint(token)}\n${url}` : null;
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': userAgent,
      ...(init.headers as Record<string, string> | undefined)
    };
    if (token) headers['Authorization'] = `Bearer ${token}`;
    if (cacheable) {
      const hit = cache.get(cacheKey!);
      if (hit) headers['If-None-Match'] = hit.etag;
    }
    let response: Response;
    try {
      response = await fetchFn(url, { ...init, headers });
    } catch (cause) {
      throw new GitHubApiError('network_failed', '无法连接 GitHub API', undefined, { cause });
    }
    trackQuota(response);
    if (!response.ok && !(cacheable && response.status === 304)) {
      if (response.status === 401 && options.onUnauthorized) {
        try {
          await options.onUnauthorized(token);
        } catch {
          // 清除失效会话失败不能掩盖原始的 401
        }
      }
      throw await httpError(response);
    }
    return { response, cacheKey };
  }

  /** 读出 JSON 正文；`size` 是正文的字符数，供 ETag 缓存记账。 */
  async function readJson(response: Response): Promise<{ json: unknown; size: number }> {
    try {
      const text = await response.text();
      return { json: JSON.parse(text) as unknown, size: text.length };
    } catch (cause) {
      throw new GitHubApiError('invalid_response', 'GitHub API 返回了无法解析的内容', response.status, { cause });
    }
  }

  function asRecord(value: unknown): JsonRecord {
    if (typeof value !== 'object' || value === null) {
      throw new GitHubApiError('invalid_response', 'GitHub API 返回了意外的响应结构');
    }
    return value as JsonRecord;
  }

  /** JSON 请求；cacheable 时按 ETag 复用缓存并接受 304。 */
  async function requestJson(path: string, init: RequestInit = {}, cacheable = false): Promise<unknown> {
    const url = path.startsWith('http') ? path : apiBase + path;
    const { response, cacheKey } = await requestRaw(url, init, cacheable);
    if (response.status === 204) return null;
    if (response.status === 304) {
      const hit = cacheKey ? cache.get(cacheKey) : undefined;
      if (hit) return hit.json;
      throw new GitHubApiError('invalid_response', 'GitHub API 返回了没有对应缓存的 304');
    }
    const { json, size } = await readJson(response);
    if (cacheable) {
      const etag = response.headers.get('etag');
      if (etag && cacheKey) cache.set(cacheKey, { etag, json, size });
    }
    return json;
  }

  function query(params: Record<string, string | number>): string {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params)) search.set(key, String(value));
    return search.toString();
  }

  /** 按 Link rel=next 分页收集；每一页都是独立请求，不做缓存。 */
  async function paginate<T>(
    path: string,
    params: Record<string, string | number>,
    parse: (item: unknown) => T
  ): Promise<T[]> {
    const result: T[] = [];
    let next: string | null = `${apiBase}${path}?${query(params)}`;
    while (next) {
      const { response } = await requestRaw(next);
      if (response.status === 204) break;
      const { json: value } = await readJson(response);
      if (!Array.isArray(value)) throw new GitHubApiError('invalid_response', 'GitHub API 分页响应不是数组');
      for (const item of value) result.push(parse(item));
      next = nextPage(response.headers.get('link'));
    }
    return result;
  }

  const repoPath = (owner: string, repo: string): string =>
    `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const filePath = (path: string): string => path.split('/').map(encodeURIComponent).join('/');

  return {
    async getAuthenticatedUser(signal?: AbortSignal): Promise<GitHubUser> {
      const json = asRecord(await requestJson('/user', { signal }, true));
      const login = requiredString(json['login'], 'login');
      const name = json['name'];
      const avatar = json['avatar_url'];
      return {
        login,
        ...(typeof name === 'string' && name.trim() ? { name } : {}),
        avatarUrl: typeof avatar === 'string' ? avatar : null
      };
    },

    async searchRepositories(queryValue: string, perPage = 30): Promise<readonly GitHubRepoSummary[]> {
      const json = asRecord(
        await requestJson(
          `/search/repositories?${query({ q: `${queryValue} fork:true`, sort: 'stars', per_page: perPage })}`
        )
      );
      const items = json['items'];
      if (!Array.isArray(items)) throw new GitHubApiError('invalid_response', '搜索响应缺少 items');
      return items.map(item => parseRepoSummary(asRecord(item)));
    },

    async listMyRepositories(perPage = 100): Promise<readonly GitHubRepoSummary[]> {
      return paginate('/user/repos', { sort: 'updated', per_page: perPage, page: 1 }, item =>
        parseRepoSummary(asRecord(item))
      );
    },

    async getRepository(owner: string, repo: string): Promise<GitHubRepo> {
      const json = asRecord(await requestJson(repoPath(owner, repo)));
      const repositoryOwner = requiredString(asRecord(json['owner'])['login'], 'owner.login');
      return {
        owner: repositoryOwner,
        repo,
        defaultBranch: requiredString(json['default_branch'], 'default_branch'),
        isPrivate: requiredBoolean(json['private'], 'private')
      };
    },

    async listBranches(owner: string, repo: string, perPage = 100): Promise<readonly GitHubBranch[]> {
      return paginate(`${repoPath(owner, repo)}/branches`, { per_page: perPage, page: 1 }, item => {
        const json = asRecord(item);
        return {
          name: requiredString(json['name'], 'branch.name'),
          sha: requiredString(asRecord(json['commit'])['sha'], 'branch.commit.sha')
        };
      });
    },

    async getBranchSha(owner: string, repo: string, branch: string): Promise<string> {
      const json = asRecord(await requestJson(`${repoPath(owner, repo)}/branches/${encodeURIComponent(branch)}`));
      const sha = asRecord(json['commit'])['sha'];
      if (typeof sha !== 'string' || !sha) throw new GitHubApiError('invalid_response', '分支响应缺少 commit.sha');
      return sha;
    },

    async getTreeFiles(owner: string, repo: string, treeSha: string): Promise<readonly GitHubTreeEntry[]> {
      const base = `${repoPath(owner, repo)}/git/trees`;
      const root = asRecord(await requestJson(`${base}/${pathSegment(treeSha, 'tree.sha')}?recursive=1`, {}, true));
      const rawTree = root['tree'];
      if (!Array.isArray(rawTree)) throw new GitHubApiError('invalid_response', '树响应缺少 tree');
      if (root['truncated'] !== undefined && typeof root['truncated'] !== 'boolean')
        throw new GitHubApiError('invalid_response', '树响应包含无效的 truncated');
      const entries = new Map<string, GitHubTreeEntry>();
      const subtrees: { path: string; sha: string }[] = [];
      const seenTrees = new Set<string>();
      const truncated = root['truncated'] === true;
      let visitedTrees = 0;
      const addBlob = (path: string, sha: string, mode: string): void => {
        if (!path || !sha) throw new GitHubApiError('invalid_response', '树响应包含无效条目');
        if (entries.has(path)) throw new GitHubApiError('invalid_response', `树响应包含重复路径：${path}`);
        if (entries.size >= GIT_WORKBENCH_LIMITS.files)
          throw new GitHubApiError('resource_limit', `远端文件数超过 ${GIT_WORKBENCH_LIMITS.files} 个`);
        entries.set(path, { path, sha, mode });
      };
      for (const item of rawTree) {
        const json = asRecord(item);
        const path = json['path'];
        if (typeof path !== 'string' || !path) throw new GitHubApiError('invalid_response', '树响应缺少 path');
        if (json['type'] === 'tree') {
          if (typeof json['sha'] !== 'string' || !json['sha'])
            throw new GitHubApiError('invalid_response', '树响应包含无效的 tree.sha');
          if (truncated) subtrees.push({ path, sha: json['sha'] });
        } else if (json['type'] === 'blob') {
          if (typeof json['sha'] !== 'string' || !json['sha'])
            throw new GitHubApiError('invalid_response', '树响应包含无效的 blob.sha');
          addBlob(path, json['sha'], String(json['mode'] ?? '100644'));
        } else if (json['type'] !== 'commit') {
          throw new GitHubApiError('invalid_response', '树响应包含未知条目类型');
        }
      }
      while (subtrees.length) {
        const subtree = subtrees.pop()!;
        const treeKey = `${subtree.path}\0${subtree.sha}`;
        if (seenTrees.has(treeKey)) continue;
        visitedTrees += 1;
        if (visitedTrees > GIT_WORKBENCH_LIMITS.files * 8)
          throw new GitHubApiError('resource_limit', '远端目录树层级或条目过多');
        seenTrees.add(treeKey);
        const json = asRecord(await requestJson(`${base}/${pathSegment(subtree.sha, 'tree.sha')}`, {}, true));
        if (json['truncated'] === true) throw new GitHubApiError('resource_limit', '远端子树响应被截断，无法安全导入');
        if (json['truncated'] !== undefined && typeof json['truncated'] !== 'boolean')
          throw new GitHubApiError('invalid_response', '子树响应包含无效的 truncated');
        const raw = json['tree'];
        if (!Array.isArray(raw)) throw new GitHubApiError('invalid_response', '子树响应缺少 tree');
        for (const item of raw) {
          const child = asRecord(item);
          const name = child['path'];
          if (typeof name !== 'string' || !name) throw new GitHubApiError('invalid_response', '子树响应缺少 path');
          const childPath = `${subtree.path}/${name}`;
          if (child['type'] === 'tree') {
            if (typeof child['sha'] !== 'string' || !child['sha'])
              throw new GitHubApiError('invalid_response', '子树响应包含无效的 tree.sha');
            subtrees.push({ path: childPath, sha: child['sha'] });
          } else if (child['type'] === 'blob') {
            if (typeof child['sha'] !== 'string' || !child['sha'])
              throw new GitHubApiError('invalid_response', '子树响应包含无效的 blob.sha');
            addBlob(childPath, child['sha'], String(child['mode'] ?? '100644'));
          } else if (child['type'] !== 'commit') {
            throw new GitHubApiError('invalid_response', '子树响应包含未知条目类型');
          }
        }
      }
      return [...entries.values()];
    },

    async getFileContents(owner: string, repo: string, path: string, ref: string): Promise<Uint8Array> {
      const json = asRecord(
        await requestJson(`${repoPath(owner, repo)}/contents/${filePath(path)}?${query({ ref })}`, {}, true)
      );
      return toBytes(json);
    },

    async getBlobContents(owner: string, repo: string, sha: string): Promise<Uint8Array> {
      const json = asRecord(
        await requestJson(`${repoPath(owner, repo)}/git/blobs/${encodeURIComponent(sha)}`, {}, true)
      );
      return toBytes(json);
    },

    async listCommits(
      owner: string,
      repo: string,
      ref: string,
      perPage = 30,
      page = 1
    ): Promise<readonly GitHubCommitSummary[]> {
      return paginate(`${repoPath(owner, repo)}/commits`, { sha: ref, per_page: perPage, page }, item => {
        const json = asRecord(item);
        return {
          oid: requiredString(json['sha'], 'commit.sha'),
          message: requiredString(asRecord(json['commit'])['message'], 'commit.message')
        };
      });
    },

    async getCommit(owner: string, repo: string, ref: string): Promise<GitHubCommitInfo> {
      const json = asRecord(await requestJson(`${repoPath(owner, repo)}/commits/${encodeURIComponent(ref)}`));
      const commit = asRecord(json['commit']);
      const parents = json['parents'];
      if (!Array.isArray(parents)) throw new GitHubApiError('invalid_response', '提交响应缺少 parents');
      return {
        sha: requiredString(json['sha'], 'commit.sha'),
        treeSha: requiredString(asRecord(commit['tree'])['sha'], 'commit.tree.sha'),
        parents: parents.map(parent => requiredString(asRecord(parent)['sha'], 'commit.parent.sha')),
        message: requiredString(commit['message'], 'commit.message')
      };
    },

    async createInitialFile(owner, repo, branch, path, bytes, message) {
      const encodedPath = path.split('/').map(encodeURIComponent).join('/');
      const result = asRecord(
        await requestJson(`${repoPath(owner, repo)}/contents/${encodedPath}`, {
          method: 'PUT',
          body: JSON.stringify({ branch, message, content: toBase64(bytes) })
        })
      );
      const commit = asRecord(result['commit']);
      const parents = commit['parents'];
      if (!Array.isArray(parents)) throw new GitHubApiError('invalid_response', '提交响应缺少 parents');
      if (parents.length) throw new GitHubApiError('conflict', '远端已经有提交，请先拉取');
      return {
        head: requiredString(commit['sha'], 'commit.sha'),
        tree: requiredString(asRecord(commit['tree'])['sha'], 'tree.sha')
      };
    },

    async createBlob(owner: string, repo: string, bytes: Uint8Array): Promise<string> {
      const json = asRecord(
        await requestJson(`${repoPath(owner, repo)}/git/blobs`, {
          method: 'POST',
          body: JSON.stringify({ content: toBase64(bytes), encoding: 'base64' })
        })
      );
      const sha = json['sha'];
      if (typeof sha !== 'string' || !sha) throw new GitHubApiError('invalid_response', 'blob 响应缺少 sha');
      return sha;
    },

    async createTree(
      owner: string,
      repo: string,
      baseTree: string | null,
      items: readonly GitHubTreeItem[]
    ): Promise<string> {
      const json = asRecord(
        await requestJson(`${repoPath(owner, repo)}/git/trees`, {
          method: 'POST',
          body: JSON.stringify({
            ...(baseTree ? { base_tree: baseTree } : {}),
            tree: items.map(item => {
              if (item.sha === null) return { path: item.path, sha: null };
              return {
                path: item.path,
                mode: item.mode ?? '100644',
                type: 'blob',
                ...(item.content !== undefined ? { content: item.content } : { sha: item.sha })
              };
            })
          })
        })
      );
      const sha = json['sha'];
      if (typeof sha !== 'string' || !sha) throw new GitHubApiError('invalid_response', '树响应缺少 sha');
      return sha;
    },

    async createCommit(
      owner: string,
      repo: string,
      message: string,
      tree: string,
      parents: readonly string[]
    ): Promise<string> {
      const json = asRecord(
        await requestJson(`${repoPath(owner, repo)}/git/commits`, {
          method: 'POST',
          body: JSON.stringify({ message, tree, parents })
        })
      );
      const sha = json['sha'];
      if (typeof sha !== 'string' || !sha) throw new GitHubApiError('invalid_response', '提交响应缺少 sha');
      return sha;
    },

    async createRef(owner, repo, branch, sha) {
      await requestJson(`${repoPath(owner, repo)}/git/refs`, {
        method: 'POST',
        body: JSON.stringify({ ref: `refs/heads/${branch}`, sha })
      });
    },

    async updateRef(owner: string, repo: string, ref: string, sha: string, force = false): Promise<void> {
      const encodedRef = ref.split('/').map(encodeURIComponent).join('/');
      await requestJson(`${repoPath(owner, repo)}/git/refs/${encodedRef}`, {
        method: 'PATCH',
        body: JSON.stringify(force ? { sha, force } : { sha })
      });
    },

    async createRepository(name: string, isPrivate: boolean): Promise<GitHubRepoSummary> {
      const json = asRecord(
        await requestJson('/user/repos', { method: 'POST', body: JSON.stringify({ name, private: isPrivate }) })
      );
      return parseRepoSummary(json);
    },

    async getZipball(
      owner: string,
      repo: string,
      ref: string,
      maxBytes = Number.POSITIVE_INFINITY
    ): Promise<Uint8Array> {
      const url = `${apiBase}${repoPath(owner, repo)}/zipball/${encodeURIComponent(ref)}`;
      const token = await getToken();
      const headers: Record<string, string> = {
        Accept: 'application/vnd.github+raw',
        'User-Agent': userAgent
      };
      if (token) headers['Authorization'] = `Bearer ${token}`;
      let response: Response;
      try {
        response = await fetchFn(url, { headers });
      } catch (cause) {
        throw new GitHubApiError('network_failed', '无法连接 GitHub API', undefined, { cause });
      }
      trackQuota(response);
      if (!response.ok) throw await httpError(response);
      return readResponseBytes(response, maxBytes);
    },

    quota(): GitHubQuota {
      return quotaState;
    },

    clearCache(): void {
      cache.clear();
    }
  };
}
