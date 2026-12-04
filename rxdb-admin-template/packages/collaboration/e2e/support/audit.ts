import { expect, type BrowserContext, type Locator, type Page } from '@playwright/test';
import type { Audit } from '../../src/model.js';
import type { StackKeys, WorkspaceKey } from './types.js';

/**
 * 审计页（ADMIN-US-259）的用例助手：条目、按动作找条目、绕过界面直接写审计表、按页面里的会话读审计投影（含按动作与操作者筛出的标识，
 * AC#4），筛选条，向审计的读取结果里插一条登记表里没有的事件（AC#3），以及脱敏邮箱与合并追溯（步骤三）。
 */

/** 审计页上的全部条目（新的在上）。 */
export const auditEntries = (page: Page): Locator => page.getByTestId('audit-entry');

/** 某种动作的条目（`data-action`）。 */
export const entryOf = (page: Page, action: string): Locator =>
  page.locator(`[data-testid="audit-entry"][data-action="${action}"]`);

/** 审计页上各条目的事件标识，按页面顺序（新的在上）。 */
export async function auditEventIds(page: Page): Promise<string[]> {
  return auditEntries(page).evaluateAll(nodes => nodes.map(node => (node as HTMLElement).dataset['eventId'] ?? ''));
}

/**
 * 故事写定的脱敏形式（ADMIN-US-259）：本地部分只留第一个字符、其余换成 `***`，域名保留，一律小写（`jane@example.com` 记为
 * `j***@example.com`）。按规则在用例里独立算出，不引服务端的实现，免得用例与实现一起错。
 */
export function maskedEmail(email: string): string {
  const [local, domain] = email.toLowerCase().split('@');
  return `${Array.from(local!)[0]}***@${domain}`;
}

/** 条目里的合并追溯展开区（ADMIN-US-259 AC#5）与它的一项（`audit-trace-*`）。 */
export const traceOf = (entry: Locator): Locator => entry.getByTestId('audit-entry-trace');
export const traceRow = (entry: Locator, part: string): Locator => traceOf(entry).getByTestId(`audit-trace-${part}`);

/** 短标识：UUID 取末 8 位（与界面的 `shortId()` 相同）。 */
export const shortIdOf = (id: string): string =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) ? id.slice(-8)
  : id.length > 12 ? `${id.slice(0, 12)}…`
  : id;

/**
 * 以页面里的会话直接对 PostgREST 发写请求（插入、修改、删除），绕过界面与命令入口；交回状态码与正文。审计表对客户端角色只有 SELECT，
 * 这些请求都应被拒（AC#8）。
 */
export async function restWrite(
  page: Page,
  fixture: StackKeys,
  method: 'POST' | 'PATCH' | 'DELETE',
  path: string,
  body?: unknown
): Promise<{ status: number; text: string }> {
  return page.evaluate(
    async ({ url, key, method, path, body }) => {
      const storage = Object.keys(localStorage).find(item => item.startsWith('admin-collaboration-auth:'));
      if (!storage) throw new Error('Missing authenticated test session');
      const session = JSON.parse(localStorage.getItem(storage)!) as { access_token: string };
      const response = await fetch(`${url}/rest/v1/${path}`, {
        method,
        headers: {
          apikey: key,
          Authorization: `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
          Prefer: 'return=representation'
        },
        ...(body === undefined ? {} : { body: JSON.stringify(body) })
      });
      return { status: response.status, text: await response.text() };
    },
    { url: fixture.supabaseUrl, key: fixture.supabaseKey, method, path, body }
  );
}

/**
 * 向审计页第一次读到的一窗里插一条登记表里没有的事件（AC#3：新服务端先于新前端上线时会出现）：拦下读取函数 `admin_audit_page` 的第一次
 * 响应，在第二条的位置放进一条同形状的事件。只改这一次，之后的读取原样放行。
 *
 * @returns 插入的事件
 */
export async function injectUnregisteredEvent(page: Page, action: string): Promise<Audit> {
  const injected: Audit = {
    id: `injected-${action}`,
    actorId: 'injected-actor',
    action,
    operationId: `injected-operation-${action}`,
    at: Date.now(),
    details: { taskId: 'injected-branch', note: 'from a newer server' }
  };
  let done = false;
  await page.route('**/rest/v1/rpc/admin_audit_page', async route => {
    if (done) return route.continue();
    done = true;
    const response = await route.fetch();
    const rows = (await response.json()) as { details: Audit }[];
    const [first] = rows;
    expect(first, '审计里至少有初始化一条').toBeDefined();
    rows.splice(1, 0, { ...first, details: { ...injected, actorId: first.details.actorId } });
    await route.fulfill({ response, json: rows });
  });
  return injected;
}

/** 经审计投影 `admin_audit_events` 读这个工作台的全部审计（按页面里的会话，RLS 裁决），按写入顺序。 */
export async function auditRows(
  page: Page,
  fixture: StackKeys,
  workspace: WorkspaceKey
): Promise<{ status: number; body: unknown }> {
  return page.evaluate(
    async ({ url, key, path }) => {
      const storage = Object.keys(localStorage).find(item => item.startsWith('admin-collaboration-auth:'));
      if (!storage) throw new Error('Missing authenticated test session');
      const session = JSON.parse(localStorage.getItem(storage)!) as { access_token: string };
      const response = await fetch(`${url}/rest/v1/${path}`, {
        headers: { apikey: key, Authorization: `Bearer ${session.access_token}` }
      });
      return { status: response.status, body: (await response.json()) as unknown };
    },
    {
      url: fixture.supabaseUrl,
      key: fixture.supabaseKey,
      path: `admin_audit_events?team_id=eq.${workspace.teamId}&app_id=eq.${workspace.appId}&select=id,actor_id,action,details&order=seq`
    }
  );
}

/** 审计页的两个筛选（ADMIN-US-259 AC#4）：类别与操作者，都是原生下拉，取值来自地址。 */
export function auditFilters(page: Page): { category: Locator; actor: Locator } {
  return { category: page.getByTestId('audit-filter-category'), actor: page.getByTestId('audit-filter-actor') };
}

/**
 * 经审计投影按动作与操作者筛出的事件标识，新的在上（按页面里的会话读，RLS 裁决）：用来核对审计页在服务端筛选、逐页加载的结果不漏不重。
 * 投影本身不含升级前写下的订阅与标记通知已读。
 */
export async function filteredAuditIds(
  page: Page,
  fixture: StackKeys,
  workspace: WorkspaceKey,
  filter: { actions?: readonly string[]; actorId?: string }
): Promise<string[]> {
  const conditions = [
    `team_id=eq.${workspace.teamId}`,
    `app_id=eq.${workspace.appId}`,
    ...(filter.actions ? [`action=in.(${filter.actions.join(',')})`] : []),
    ...(filter.actorId ? [`actor_id=eq.${filter.actorId}`] : [])
  ];
  return page.evaluate(
    async ({ url, key, path }) => {
      const storage = Object.keys(localStorage).find(item => item.startsWith('admin-collaboration-auth:'));
      if (!storage) throw new Error('Missing authenticated test session');
      const session = JSON.parse(localStorage.getItem(storage)!) as { access_token: string };
      const response = await fetch(`${url}/rest/v1/${path}`, {
        headers: { apikey: key, Authorization: `Bearer ${session.access_token}` }
      });
      if (!response.ok) throw new Error(`audit ids: ${response.status} ${await response.text()}`);
      return ((await response.json()) as { id: string }[]).map(row => row.id);
    },
    {
      url: fixture.supabaseUrl,
      key: fixture.supabaseKey,
      path: `admin_audit_events?${conditions.join('&')}&select=id&order=seq.desc`
    }
  );
}

/** 断网、关掉全部标签页后重新打开 `path`；记下之后发往云端读取接口（PostgREST）与命令入口的请求（离线冷启动，AC#7）。 */
export async function reopenOffline(context: BrowserContext, path: string) {
  await context.setOffline(true);
  const cloud: string[] = [];
  context.on('request', request => {
    if (/\/rest\/v1\/|\/collaboration-api\//.test(request.url())) cloud.push(request.url());
  });
  for (const open of context.pages()) await open.close();
  const page = await context.newPage();
  await page.goto(path);
  return { page, cloud };
}
