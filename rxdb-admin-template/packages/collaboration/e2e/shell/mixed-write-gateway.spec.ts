import { junctionEntityId } from '@aiao/rxdb';
import { expect, test, type APIRequestContext } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';
import { createHash, randomUUID } from 'node:crypto';
import { diffRecords } from '../../src/changes.js';
import type { Records } from '../../src/model.js';
import { fixtures, roleFixture, type RoleFixture, type RoleSpace } from '../fixtures.js';
import { exchangeCommit } from '../support/api.js';

/**
 * 混合写入（ADMIN-EPIC-011）各故事里「绕过界面」的验收：在全栈用例的一次性栈上，以真实账号经网关直接请求 PostgREST
 * （GoTrue 签发的令牌；访客只带公开密钥），裁决全部来自产品迁移 202612130281～202612130286 的行级安全、授权函数与服务端命令，
 * 与 `src/server/{catalog-publish,orders,storefront}.integration.spec.ts` 在数据库层验过的规则同口径。
 * - 数据都经真实的写路径准备：商品经命令入口的合并发布（任务、提交、变更请求、候选、合并），成员的订单经 `admin_order_command`，
 *   用户的购物车经 REST 直写、下单经 `storefront_place_order`。要公开商品或用户订单的用例用栈上部署的那一个工作台（角色夹具
 *   `deployed`），品名各轮不同，用完再经合并撤下，公开投影里不留本轮的商品。
 * - 邮箱未验证的账号先以验证码登录，再由夹具改成未验证（`/__email-confirmed`），会话仍然有效。
 * - 「得到空或被拒」：200 与空数组，或 401（访客）/ 403（登录角色）与错误码 42501。每组负例都配一个读得到的正例（本人、成员或访客），
 *   证明请求本身的形状没错；每个用例最后核对数据没有变化。
 * 夹具路由只在本机拓扑提供，用例带 `@local-fixture`。
 */
interface Account {
  id: string;
  email: string;
  otp: string;
}
/** 一个已登录的会话：账号标识与 GoTrue 签发的 access token。 */
interface Session {
  id: string;
  token: string;
}
/** 访客只带公开密钥，没有会话。 */
type Caller = Session | 'visitor';
interface Reply {
  status: number;
  body: unknown;
  text: string;
}
interface Product {
  id: string;
  name: string;
  price: number;
}
type Gateway = ReturnType<typeof gatewayOf>;

const visitor = 'visitor' as const;
const local = { tag: '@local-fixture' };

function parse(text: string): unknown {
  try {
    return text ? (JSON.parse(text) as unknown) : null;
  } catch {
    return null;
  }
}

/**
 * 网关的 PostgREST：以访客（公开密钥）或某个会话的令牌请求；结构缓存正在重载（503 `PGRST002`）时短暂重试，其余结果原样交回。
 */
function gatewayOf(request: APIRequestContext, fixture: RoleFixture) {
  async function call(who: Caller, path: string, init: { method?: string; data?: unknown } = {}): Promise<Reply> {
    for (let attempt = 0; ; attempt++) {
      const response = await request.fetch(`${fixture.supabaseUrl}/rest/v1/${path}`, {
        method: init.method ?? 'GET',
        headers: {
          apikey: fixture.supabaseKey,
          authorization: `Bearer ${who === visitor ? fixture.supabaseKey : who.token}`,
          'content-type': 'application/json',
          prefer: 'return=representation'
        },
        data: init.data
      });
      const text = await response.text();
      if (response.status() !== 503 || !text.includes('PGRST002') || attempt >= 20)
        return { status: response.status(), body: parse(text), text };
      await new Promise(resolve => setTimeout(resolve, 250));
    }
  }
  const rpc = (who: Caller, fn: string, args: Record<string, unknown> = {}) =>
    call(who, `rpc/${fn}`, { method: 'POST', data: args });
  async function rows<T = Record<string, unknown>>(who: Caller, path: string): Promise<T[]> {
    const reply = await call(who, path);
    expect(reply.status, `GET ${path}: ${reply.text}`).toBe(200);
    return reply.body as T[];
  }
  return { rest: call, rpc, rows };
}

const errorOf = (reply: Reply) =>
  (reply.body ?? {}) as { code?: string; details?: string | null; hint?: string | null; message?: string };
/** 被拒：访客 401、登录角色 403，错误码 42501（权限不足）；给了 `details` 时另核对拒绝的原因。 */
function expectDenied(reply: Reply, who: Caller, label: string, details?: string) {
  expect([reply.status, errorOf(reply).code], `${label}: ${reply.text}`).toEqual([
    who === visitor ? 401 : 403,
    '42501'
  ]);
  if (details) expect(errorOf(reply).details, label).toBe(details);
}
/** 得到空或被拒：读取 200 与空数组；更新、删除被行级安全滤掉时同样是 200 与空数组（一行都没命中）。 */
function expectNone(reply: Reply, who: Caller, label: string) {
  if (reply.status === 200) expect(reply.body, `${label}: ${reply.text}`).toEqual([]);
  else expectDenied(reply, who, label);
}
/** 下单与取消按规则被拒（SQLSTATE ZA286）：原因在 `details`，`hint` 是给人看的说明。 */
function expectRefused(reply: Reply, reasons: string[], label: string) {
  expect(reply.status, `${label}: ${reply.text}`).toBeGreaterThanOrEqual(400);
  expect(errorOf(reply).code, `${label}: ${reply.text}`).toBe('ZA286');
  expect(reasons, `${label}: ${reply.text}`).toContain(errorOf(reply).details);
  expect(errorOf(reply).hint, label).toBeTruthy();
}

async function signIn(fixture: RoleFixture, account: Account): Promise<Session> {
  const client = createClient(fixture.supabaseUrl, fixture.supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const { data, error } = await client.auth.verifyOtp({ email: account.email, token: account.otp, type: 'email' });
  if (error || !data.session) throw error ?? new Error(`No session for ${account.email}`);
  return { id: account.id, token: data.session.access_token };
}
/** 登录之后把邮箱改成未验证（夹具 `/__email-confirmed`，只改本轮建的账号）：会话仍然有效。 */
async function unverify(request: APIRequestContext, account: Account) {
  const response = await request.get(`${fixtures}/__email-confirmed?userId=${account.id}&confirmed=0`);
  expect(response.ok(), await response.text()).toBe(true);
}

/** 经命令入口提交一条协作命令（与浏览器同一条写路径），期望成功。 */
async function command(
  request: APIRequestContext,
  actor: Session,
  workspace: RoleSpace,
  body: Record<string, unknown>
): Promise<Record<string, unknown>> {
  const response = await request.post(
    `/collaboration-api/workspaces/${encodeURIComponent(workspace.teamId)}/${encodeURIComponent(workspace.appId)}/commands`,
    { headers: { authorization: `Bearer ${actor.token}` }, data: { ...body, operationId: randomUUID() } }
  );
  const text = await response.text();
  expect(response.status(), `${String(body['type'])}: ${text}`).toBe(200);
  return JSON.parse(text) as Record<string, unknown>;
}

/** 把商品从 `before` 改成 `after`：在任务分支上提交、送审、生成候选并合并（工作台无需审核）。 */
async function mergeCatalog(
  request: APIRequestContext,
  gateway: Gateway,
  fixture: RoleFixture,
  admin: Session,
  before: Records,
  after: Records
) {
  const workbench = fixture.workbench;
  const [{ head }] = await gateway.rows<{ head: string }>(
    admin,
    `admin_workspaces?team_id=eq.${workbench.teamId}&app_id=eq.${workbench.appId}&select=head`
  );
  const id = `catalog-${randomUUID().slice(0, 8)}`;
  const commit = exchangeCommit(
    `${id}-c1`,
    head,
    admin.id,
    id,
    diffRecords(before, after, () => 'catalog')
  );
  await command(request, admin, workbench, { type: 'task', id, name: id, expectedHead: head });
  await command(request, admin, workbench, {
    type: 'upload',
    register: null,
    taskId: id,
    expectedHead: head,
    commits: [commit]
  });
  await command(request, admin, workbench, {
    type: 'pr',
    id,
    taskId: id,
    title: id,
    description: '',
    target: 'shared'
  });
  await command(request, admin, workbench, { type: 'pr_state', prId: id, status: 'review', expectedRevision: 0 });
  const candidate = await command(request, admin, workbench, {
    type: 'candidate',
    prId: id,
    expectedRevision: 1,
    resolutions: []
  });
  await command(request, admin, workbench, {
    type: 'merge',
    prId: id,
    candidateId: candidate['candidateId'],
    expectedSource: commit.commitId,
    expectedTarget: head
  });
}

/**
 * 上架：部署的工作台合并两条公开商品（台灯、灯泡）与一条内部商品（样品），公开投影随合并只多出两条公开的。
 * `retire()` 再经合并删掉这三条，公开投影随之移除。
 */
async function openShop(request: APIRequestContext, gateway: Gateway, fixture: RoleFixture, admin: Session) {
  const tag = randomUUID().slice(0, 8);
  const lamp: Product = { id: randomUUID(), name: `台灯-${tag}`, price: 99 };
  const bulb: Product = { id: randomUUID(), name: `灯泡-${tag}`, price: 5 };
  const sample: Product = { id: randomUUID(), name: `样品-${tag}`, price: 1 };
  const item = (product: Product, cost: number, visibility: 'public' | 'internal') => ({
    entity: 'CatalogItem',
    fields: { name: product.name, category: '家居', price: product.price, cost, visibility }
  });
  const shelf: Records = {
    [lamp.id]: item(lamp, 40, 'public'),
    [bulb.id]: item(bulb, 2, 'public'),
    [sample.id]: item(sample, 0.5, 'internal')
  };
  await mergeCatalog(request, gateway, fixture, admin, {}, shelf);
  const published = await gateway.rows<{ id: string }>(
    visitor,
    `published_catalog_items?id=in.(${lamp.id},${bulb.id},${sample.id})&select=id`
  );
  expect(published.map(row => row.id).sort(), '部署的工作台只发布公开商品').toEqual([lamp.id, bulb.id].sort());
  return { lamp, bulb, sample, retire: () => mergeCatalog(request, gateway, fixture, admin, shelf, {}) };
}

/** 成员建的订单（两条订单项）的建单命令。 */
function memberOrder(workbench: RoleSpace, initiator: string) {
  const id = randomUUID();
  const number = `NO-${id.slice(0, 8)}`;
  const items = [
    { id: randomUUID(), name: '螺丝', unitPrice: 1.5, quantity: 10 },
    { id: randomUUID(), name: '螺母', unitPrice: 0.5, quantity: 20 }
  ];
  return {
    id,
    number,
    items,
    body: {
      initiator,
      type: 'create',
      teamId: workbench.teamId,
      appId: workbench.appId,
      order: { id, number, amount: 25 },
      items
    }
  };
}
/** 订单命令（幂等键每次新取）。 */
const orderCommand = (gateway: Gateway, who: Caller, body: Record<string, unknown>) =>
  gateway.rpc(who, 'admin_order_command', { p_command: { key: randomUUID(), ...body } });
async function createOrder(gateway: Gateway, who: Session, body: Record<string, unknown>) {
  const reply = await orderCommand(gateway, who, body);
  expect(reply.status, reply.text).toBe(200);
  expect(reply.body).toMatchObject({ status: 'applied' });
}

const callerId = (who: Caller) => (who === visitor ? null : who.id);
const line = (product: Product, quantity: number, unitPrice = product.price) => ({
  productId: product.id,
  quantity,
  unitPrice
});
const placeOrder = (gateway: Gateway, who: Caller, items: unknown[], id = randomUUID(), initiator = callerId(who)) =>
  gateway.rpc(who, 'storefront_place_order', { p_order: { id, initiator, items } });
const cancelOrder = (gateway: Gateway, who: Caller, orderId: string, initiator = callerId(who)) =>
  gateway.rpc(who, 'storefront_cancel_order', { p_command: { key: randomUUID(), initiator, orderId } });
/** 结算成功：返回订单标识。 */
async function checkout(gateway: Gateway, who: Session, items: unknown[]): Promise<string> {
  const reply = await placeOrder(gateway, who, items);
  expect(reply.status, reply.text).toBe(200);
  expect(reply.body).toMatchObject({ status: 'applied' });
  return (reply.body as { orderId: string }).orderId;
}

/** 购物车行标识：账号自己的购物车密钥与商品派生（SHA-256 的前 16 字节按 UUID 写出，同 storefront.integration.spec.ts 的 cartRowId）。 */
function cartRowId(key: string, productId: string) {
  const hex = createHash('sha256').update(`${key}:${productId}`).digest('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-8${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}
async function cartKey(gateway: Gateway, who: Session): Promise<string> {
  const reply = await gateway.rpc(who, 'storefront_cart_key');
  expect(reply.status, reply.text).toBe(200);
  return reply.body as string;
}
/** 本人经 REST 把一件商品加入自己的购物车（行记在本人名下）。 */
async function addToCart(gateway: Gateway, who: Session, product: Product, quantity: number): Promise<string> {
  const id = cartRowId(await cartKey(gateway, who), product.id);
  const reply = await gateway.rest(who, 'storefront_cart_items', {
    method: 'POST',
    data: { id, userId: who.id, productId: product.id, quantity, createdBy: who.id, updatedBy: who.id }
  });
  expect(reply.status, reply.text).toBe(201);
  return id;
}
const cartOf = (gateway: Gateway, who: Session) =>
  gateway.rows(who, 'storefront_cart_items?select=id,userId,productId,quantity,updatedAt&order=id');
const myOrdersOf = (gateway: Gateway, who: Session) =>
  gateway.rows(who, 'storefront_my_orders?select=id,userId,number,amount,status,note,items,updatedAt&order=id');
/** 授权函数交出的作用域与权限（经 PostgREST 的 `rpc`，与平台适配器读授权同一个入口）。 */
async function grantsOf(gateway: Gateway, who: Session) {
  const reply = await gateway.rpc(who, 'rxdb_caller_grants');
  expect(reply.status, reply.text).toBe(200);
  return reply.body;
}

const teamBucket = (workbench: RoleSpace) => `team:${workbench.teamId}:app:${workbench.appId}`;
const userBucket = (who: { id: string }) => `user:${who.id}`;
const pullChanges = (gateway: Gateway, who: Caller, entity: string, bucket: string) =>
  gateway.rpc(who, 'rxdb_pull_bucket_changes', {
    p_since_id: 0,
    p_limit: 10000,
    p_namespace: 'public',
    p_entity: entity,
    p_bucket: bucket
  });
const pullSnapshot = (gateway: Gateway, who: Caller, entity: string, bucket: string) =>
  gateway.rpc(who, 'rxdb_pull_bucket_snapshot', { p_namespace: 'public', p_entity: entity, p_bucket: bucket });
/** 请求一个分区的日志与快照都被拒（分区不在调用者的分区函数里）。 */
async function expectBucketDenied(gateway: Gateway, who: Caller, entity: string, bucket: string, label: string) {
  expectDenied(await pullChanges(gateway, who, entity, bucket), who, `${label}：${entity} 日志 ${bucket}`);
  expectDenied(await pullSnapshot(gateway, who, entity, bucket), who, `${label}：${entity} 快照 ${bucket}`);
}
/** 一个分区里某条记录的日志类型（按主干拉取，调用者读得到这个分区）。 */
async function logTypes(gateway: Gateway, who: Caller, entity: string, bucket: string, entityId: string) {
  const reply = await pullChanges(gateway, who, entity, bucket);
  expect(reply.status, reply.text).toBe(200);
  return (reply.body as { entityId: string; type: string }[])
    .filter(row => row.entityId === entityId)
    .map(row => row.type);
}

/** 工作台的只读投影与主干记录表（含成员与邀请），访客与非成员都读不到任何一行。 */
const workbenchRelations = [
  'admin_workspaces',
  'admin_members',
  'admin_invitations',
  'admin_tasks',
  'admin_prs',
  'admin_candidates',
  'admin_reviews',
  'admin_threads',
  'admin_comments',
  'admin_notifications',
  'admin_receipts',
  'admin_commits',
  'admin_schemas',
  'admin_task_comparisons',
  'admin_audit_events',
  'shared_records',
  'admin_shared',
  'admin_audit',
  'admin_changes',
  'admin_workspace_versions'
];
/** 工作台的订单与订单项（经成员的会话读，按工作台过滤）。 */
async function ordersOf(gateway: Gateway, member: Session, workbench: RoleSpace) {
  const where = `teamId=eq.${workbench.teamId}&appId=eq.${workbench.appId}`;
  return {
    orders: await gateway.rows(
      member,
      `admin_orders?${where}&select=id,number,amount,status,note,revision,source,customerId,updatedAt&order=id`
    ),
    items: await gateway.rows(
      member,
      `admin_order_items?${where}&select=id,orderId,name,unitPrice,quantity,updatedAt&order=id`
    )
  };
}

/**
 * 推送入口（平台的 `rxdb_mutations`）上「删除一条不存在的购物车行」并附一条主干的删除日志：日志的实体与分区取自载荷
 * （安全评审复核 RV-01a26df6546b…：伪造公开商品、工作台订单或别人购物车的删除）。
 */
const pushedDelete = (gateway: Gateway, who: Caller, entity: string, bucket: string, entityId: string) =>
  gateway.rpc(who, 'rxdb_mutations', {
    p_deletes: [{ table: 'storefront_cart_items', schema: 'public', ids: [entityId] }],
    p_changes: [
      {
        namespace: 'public',
        entity,
        table: 'storefront_cart_items',
        schema: 'public',
        entityId,
        type: 'DELETE',
        branchId: 'main',
        inversePatch: { rxdb_bucket: bucket }
      }
    ],
    p_skip_sync: true
  });
/** 推送入口改写一行购物车（改数量），带逐实体回执。 */
const pushedRewrite = (gateway: Gateway, who: Session, entityId: string) =>
  gateway.rpc(who, 'rxdb_mutations', {
    p_updates: [{ table: 'storefront_cart_items', schema: 'public', data: [{ id: entityId, quantity: 9 }] }],
    p_changes: [
      {
        namespace: 'public',
        entity: 'CartItem',
        table: 'storefront_cart_items',
        schema: 'public',
        entityId,
        type: 'UPDATE',
        branchId: 'main',
        patch: { quantity: 9 }
      }
    ],
    p_skip_sync: true,
    p_receipts: true
  });
/** 把回复里出现的标识换成占位符：两次请求只差在提交的标识时，换完应当逐字相同。 */
const masked = (reply: Reply, id: string) => ({ status: reply.status, body: parse(reply.text.replaceAll(id, '<id>')) });

test(
  '访客只持有公开密钥、知道公开商品的标识，绕过界面：读不到主干记录、成员、邀请、工作台订单、别人的购物车与订单副本，写不进公开投影；请求工作台分区与个人分区的日志与快照、调用授权函数、存在性探针、推送、下单、取消与订单命令都被拒；数据不变（ADMIN-US-283 AC#8；ADMIN-US-284 AC#4、ADMIN-US-285 AC#10、ADMIN-US-286 AC#13 的访客一侧）',
  local,
  async ({ request }) => {
    test.setTimeout(180_000);
    const fixture = await roleFixture(request, 1, 'none', 'current', true);
    const gateway = gatewayOf(request, fixture);
    const { workbench } = fixture;
    const admin = await signIn(fixture, fixture.accounts.admin);
    const alice = await signIn(fixture, fixture.extra[0]);
    const shop = await openShop(request, gateway, fixture, admin);
    const member = memberOrder(workbench, admin.id);
    await createOrder(gateway, admin, member.body);
    const customerOrder = await checkout(gateway, alice, [line(shop.lamp, 2)]);
    const cartRow = await addToCart(gateway, alice, shop.bulb, 3);
    const snapshot = async () => ({
      published: await gateway.rows(
        visitor,
        `published_catalog_items?id=in.(${shop.lamp.id},${shop.bulb.id})&select=id,name,category,price,updatedAt&order=id`
      ),
      ...(await ordersOf(gateway, admin, workbench)),
      members: await gateway.rows(
        admin,
        `admin_members?team_id=eq.${workbench.teamId}&app_id=eq.${workbench.appId}&select=user_id,permissions,generation&order=user_id`
      ),
      cart: await cartOf(gateway, alice),
      myOrders: await myOrdersOf(gateway, alice)
    });
    const before = await snapshot();
    expect(before.orders.map(order => order['id']).sort()).toEqual([member.id, customerOrder].sort());
    expect(before.cart.map(row => row['id'])).toEqual([cartRow]);
    expect(before.myOrders.map(order => order['id'])).toEqual([customerOrder]);

    // 读：工作台的投影、主干记录、成员与邀请、订单与订单项、别人的购物车与订单副本，整表与按已知标识都得到空或被拒
    for (const relation of [
      ...workbenchRelations,
      'admin_orders',
      'admin_order_items',
      'storefront_cart_items',
      'storefront_my_orders'
    ])
      expectNone(await gateway.rest(visitor, `${relation}?select=*&limit=20`), visitor, `访客读 ${relation}`);
    for (const path of [
      `shared_records?record_id=in.(${shop.lamp.id},${shop.sample.id})`,
      `admin_orders?id=in.(${member.id},${customerOrder})`,
      `admin_order_items?orderId=eq.${member.id}`,
      `storefront_cart_items?userId=eq.${alice.id}`,
      `storefront_my_orders?id=eq.${customerOrder}`
    ])
      expectNone(await gateway.rest(visitor, path), visitor, `访客读 ${path}`);
    // 正例：访客读得到公开投影（只有名称、分类、售价），拉得到 public 分区
    expect(await gateway.rows(visitor, `published_catalog_items?id=eq.${shop.lamp.id}&select=name,price`)).toEqual([
      { name: shop.lamp.name, price: shop.lamp.price }
    ]);
    const publicSnapshot = await pullSnapshot(gateway, visitor, 'PublishedCatalogItem', 'public');
    expect(publicSnapshot.status, publicSnapshot.text).toBe(200);
    expect((publicSnapshot.body as { id: string }[]).map(row => row.id)).toContain(shop.lamp.id);

    // 写公开投影：插入被拒，更新与删除一行都没命中
    expectDenied(
      await gateway.rest(visitor, 'published_catalog_items', {
        method: 'POST',
        data: { id: randomUUID(), name: '伪造', category: '家居', price: 1 }
      }),
      visitor,
      '访客插入公开投影'
    );
    expectNone(
      await gateway.rest(visitor, `published_catalog_items?id=eq.${shop.lamp.id}`, {
        method: 'PATCH',
        data: { price: 0 }
      }),
      visitor,
      '访客改公开投影'
    );
    expectNone(
      await gateway.rest(visitor, `published_catalog_items?id=eq.${shop.lamp.id}`, { method: 'DELETE' }),
      visitor,
      '访客删公开投影'
    );

    // 工作台分区与个人分区的日志与快照
    for (const entity of ['AdminOrder', 'AdminOrderItem'])
      await expectBucketDenied(gateway, visitor, entity, teamBucket(workbench), '访客');
    for (const entity of ['CartItem', 'MyOrder'])
      await expectBucketDenied(gateway, visitor, entity, userBucket(alice), '访客');

    // 授权函数、存在性探针、推送入口、下单、取消与订单命令：访客没有执行权
    expectDenied(await gateway.rpc(visitor, 'rxdb_caller_grants'), visitor, '访客调用授权函数');
    expectDenied(
      await gateway.rpc(visitor, 'rxdb_existing_ids', {
        p_table: 'admin_orders',
        p_schema: 'public',
        p_ids: [member.id, customerOrder]
      }),
      visitor,
      '访客探订单'
    );
    expectDenied(
      await gateway.rpc(visitor, 'rxdb_existing_ids', {
        p_table: 'storefront_cart_items',
        p_schema: 'public',
        p_ids: [cartRow]
      }),
      visitor,
      '访客探购物车'
    );
    expectDenied(
      await pushedDelete(gateway, visitor, 'PublishedCatalogItem', 'public', shop.lamp.id),
      visitor,
      '访客经推送入口写日志'
    );
    expectDenied(await placeOrder(gateway, visitor, [line(shop.lamp, 1)]), visitor, '访客下单');
    expectDenied(await cancelOrder(gateway, visitor, customerOrder), visitor, '访客取消');
    expectDenied(
      await orderCommand(gateway, visitor, memberOrder(workbench, admin.id).body),
      visitor,
      '访客调用订单命令'
    );

    expect(await snapshot()).toEqual(before);
    await shop.retire();
  }
);

test(
  '只读成员读得到全部订单，订单命令与经 REST 直写订单表都被拒；登录的非成员、邮箱未验证的成员与访客读不到订单与订单项，命令、工作台分区的日志与快照被拒；以管理员的会话提交发起人是编辑者的建单与删除被拒；非成员用存在性探针至多得知标识是否存在（ADMIN-US-284 AC#3、AC#4、AC#5、AC#15 的绕过界面部分）',
  local,
  async ({ request }) => {
    test.setTimeout(150_000);
    const fixture = await roleFixture(request, 1, 'none');
    const gateway = gatewayOf(request, fixture);
    const { workbench } = fixture;
    const admin = await signIn(fixture, fixture.accounts.admin);
    const editor = await signIn(fixture, fixture.accounts.editor);
    const viewer = await signIn(fixture, fixture.accounts.viewer);
    const unverified = await signIn(fixture, fixture.accounts.merger);
    const outsider = await signIn(fixture, fixture.extra[0]);
    await unverify(request, fixture.accounts.merger);
    const adminOrder = memberOrder(workbench, admin.id);
    await createOrder(gateway, admin, adminOrder.body);
    const editorOrder = memberOrder(workbench, editor.id);
    await createOrder(gateway, editor, editorOrder.body);
    const before = await ordersOf(gateway, admin, workbench);
    expect(before.orders.map(order => order['id']).sort()).toEqual([adminOrder.id, editorOrder.id].sort());
    expect(before.items).toHaveLength(4);
    expect(before.orders.find(order => order['id'] === editorOrder.id)).toMatchObject({ revision: 1 });

    // AC#3：只读成员读得到全部订单与订单项、拉得到工作台分区；命令被拒（没有编辑权），直接写订单表与订单项表被拒
    expect(await ordersOf(gateway, viewer, workbench)).toEqual(before);
    const viewerSnapshot = await pullSnapshot(gateway, viewer, 'AdminOrder', teamBucket(workbench));
    expect(viewerSnapshot.status, viewerSnapshot.text).toBe(200);
    expect((viewerSnapshot.body as { id: string }[]).map(row => row.id)).toEqual(
      expect.arrayContaining([adminOrder.id, editorOrder.id])
    );
    expectDenied(
      await orderCommand(gateway, viewer, memberOrder(workbench, viewer.id).body),
      viewer,
      '只读成员建单',
      'forbidden'
    );
    expectDenied(
      await orderCommand(gateway, viewer, {
        initiator: viewer.id,
        type: 'update',
        teamId: workbench.teamId,
        appId: workbench.appId,
        orderId: adminOrder.id,
        baseRevision: 1,
        order: { amount: 1 }
      }),
      viewer,
      '只读成员改单',
      'forbidden'
    );
    expectDenied(
      await gateway.rest(viewer, 'admin_orders', {
        method: 'POST',
        data: { id: randomUUID(), teamId: workbench.teamId, appId: workbench.appId, number: '直写' }
      }),
      viewer,
      '只读成员直写订单表'
    );
    expectDenied(
      await gateway.rest(viewer, 'admin_order_items', {
        method: 'POST',
        data: {
          id: randomUUID(),
          teamId: workbench.teamId,
          appId: workbench.appId,
          orderId: adminOrder.id,
          name: '直写',
          unitPrice: 1,
          quantity: 1
        }
      }),
      viewer,
      '只读成员直写订单项表'
    );
    for (const [path, data] of [
      [`admin_orders?id=eq.${adminOrder.id}`, { amount: 0 }],
      [`admin_order_items?orderId=eq.${adminOrder.id}`, { quantity: 99 }]
    ] as const) {
      expectNone(await gateway.rest(viewer, path, { method: 'PATCH', data }), viewer, `只读成员改 ${path}`);
      expectNone(await gateway.rest(viewer, path, { method: 'DELETE' }), viewer, `只读成员删 ${path}`);
    }

    // AC#4：登录的非成员、邮箱未验证的成员与访客
    for (const [label, who] of [
      ['登录的非成员', outsider],
      ['邮箱未验证的成员', unverified],
      ['访客', visitor]
    ] as const) {
      for (const path of [
        `admin_orders?teamId=eq.${workbench.teamId}`,
        `admin_orders?id=eq.${adminOrder.id}`,
        `admin_order_items?orderId=eq.${adminOrder.id}`
      ])
        expectNone(await gateway.rest(who, path), who, `${label}读 ${path}`);
      expectDenied(
        await orderCommand(gateway, who, memberOrder(workbench, callerId(who) ?? admin.id).body),
        who,
        `${label}建单`,
        who === visitor ? undefined : 'forbidden'
      );
      for (const entity of ['AdminOrder', 'AdminOrderItem'])
        await expectBucketDenied(gateway, who, entity, teamBucket(workbench), label);
    }

    // AC#5：管理员的会话提交发起人是编辑者的建单与删除，服务端按发起人不是调用者拒绝
    const forged = memberOrder(workbench, editor.id);
    expectDenied(await orderCommand(gateway, admin, forged.body), admin, '冒用编辑者建单', 'initiator');
    expectDenied(
      await orderCommand(gateway, admin, {
        initiator: editor.id,
        type: 'delete',
        teamId: workbench.teamId,
        appId: workbench.appId,
        orderId: editorOrder.id,
        baseRevision: 1
      }),
      admin,
      '冒用编辑者删单',
      'initiator'
    );

    // AC#15：非成员用平台的存在性探针至多得知标识是否存在，读不到订单与订单项的任何字段
    const probe = await gateway.rpc(outsider, 'rxdb_existing_ids', {
      p_table: 'admin_orders',
      p_schema: 'public',
      p_ids: [adminOrder.id, randomUUID()]
    });
    expect(probe.status, probe.text).toBe(200);
    expect(
      (probe.body as string[]).every(id => id === adminOrder.id),
      probe.text
    ).toBe(true);
    for (const field of [adminOrder.number, ...adminOrder.items.map(item => item.name)])
      expect(probe.text, `探针的回复不含 ${field}`).not.toContain(field);
    const itemProbe = await gateway.rpc(outsider, 'rxdb_existing_ids', {
      p_table: 'admin_order_items',
      p_schema: 'public',
      p_ids: adminOrder.items.map(item => item.id)
    });
    expect(itemProbe.status, itemProbe.text).toBe(200);
    expect(itemProbe.text).not.toContain('螺丝');
    expect(await gateway.rows(outsider, `admin_orders?id=eq.${adminOrder.id}`)).toEqual([]);
    expect(await gateway.rows(outsider, `admin_order_items?orderId=eq.${adminOrder.id}`)).toEqual([]);

    expect(await ordersOf(gateway, admin, workbench)).toEqual(before);
  }
);

test(
  '购物车只归本人：B 读写不到 A 的购物车行、拉不到 A 的个人分区；成员同样读不到，另有自己的购物车；访客与邮箱未验证的账号写不进购物车，授权函数对访客拒绝执行、对邮箱未验证的账号不交出个人分区；按平台关联行的公式由 A 的标识与公开商品算出的标识，探针都回答不存在，经推送入口改写与改写一条不存在的行结果相同；推送入口只收调用者自己的购物车日志（ADMIN-US-285 AC#8、AC#10、AC#11、AC#17 的绕过界面部分；安全评审复核）',
  local,
  async ({ request }) => {
    test.setTimeout(180_000);
    const fixture = await roleFixture(request, 3, 'none', 'current', true);
    const gateway = gatewayOf(request, fixture);
    const { workbench } = fixture;
    const admin = await signIn(fixture, fixture.accounts.admin);
    const viewer = await signIn(fixture, fixture.accounts.viewer);
    const alice = await signIn(fixture, fixture.extra[0]);
    const bob = await signIn(fixture, fixture.extra[1]);
    const unverified = await signIn(fixture, fixture.extra[2]);
    await unverify(request, fixture.extra[2]);
    const shop = await openShop(request, gateway, fixture, admin);
    const aliceOrder = await checkout(gateway, alice, [line(shop.bulb, 1)]);
    const aliceRows = [await addToCart(gateway, alice, shop.lamp, 2), await addToCart(gateway, alice, shop.bulb, 1)];
    const aliceCart = await cartOf(gateway, alice);
    expect(aliceCart.map(row => row['id']).sort()).toEqual([...aliceRows].sort());
    expect(aliceCart.every(row => row['userId'] === alice.id)).toBe(true);
    // 正例：A 拉得到自己的个人分区；授权函数交出 A 自己的个人分区
    const ownSnapshot = await pullSnapshot(gateway, alice, 'CartItem', userBucket(alice));
    expect(ownSnapshot.status, ownSnapshot.text).toBe(200);
    expect((ownSnapshot.body as { id: string }[]).map(row => row.id).sort()).toEqual([...aliceRows].sort());
    expect(await grantsOf(gateway, alice)).toEqual([{ scope: userBucket(alice), permissions: ['read', 'edit'] }]);

    // AC#8：B 的购物车是自己的；读写 A 的购物车行、请求 A 的个人分区的日志与快照都得到空或被拒
    await addToCart(gateway, bob, shop.lamp, 1);
    expect((await cartOf(gateway, bob)).map(row => row['userId'])).toEqual([bob.id]);
    // AC#11：成员读不到任何别人的购物车；成员在用户端与普通用户相同，有自己的购物车
    await addToCart(gateway, viewer, shop.bulb, 4);
    expect((await cartOf(gateway, viewer)).map(row => row['userId'])).toEqual([viewer.id]);
    for (const [label, who] of [
      ['用户 B', bob],
      ['管理员', admin],
      ['只读成员', viewer]
    ] as const) {
      expect(await gateway.rows(who, `storefront_cart_items?userId=eq.${alice.id}`), `${label}读 A 的购物车`).toEqual(
        []
      );
      expect(await gateway.rows(who, `storefront_cart_items?id=in.(${aliceRows.join(',')})`)).toEqual([]);
      expectNone(
        await gateway.rest(who, `storefront_cart_items?userId=eq.${alice.id}`, {
          method: 'PATCH',
          data: { quantity: 9, updatedBy: who.id }
        }),
        who,
        `${label}改 A 的购物车`
      );
      expectNone(
        await gateway.rest(who, `storefront_cart_items?userId=eq.${alice.id}`, { method: 'DELETE' }),
        who,
        `${label}删 A 的购物车`
      );
      expectDenied(
        await gateway.rest(who, 'storefront_cart_items', {
          method: 'POST',
          data: {
            id: randomUUID(),
            userId: alice.id,
            productId: shop.sample.id,
            quantity: 1,
            createdBy: who.id,
            updatedBy: who.id
          }
        }),
        who,
        `${label}往 A 的购物车加一行`
      );
      for (const entity of ['CartItem', 'MyOrder'])
        await expectBucketDenied(gateway, who, entity, userBucket(alice), label);
    }

    // AC#10：访客与邮箱未验证的账号写购物车被拒；授权函数对访客拒绝执行，对邮箱未验证的账号不交出个人分区
    const ownRow = (who: Session | typeof visitor) => {
      const userId = who === visitor ? randomUUID() : who.id;
      return { id: randomUUID(), userId, productId: shop.lamp.id, quantity: 1, createdBy: userId, updatedBy: userId };
    };
    for (const who of [visitor, unverified])
      expectDenied(
        await gateway.rest(who, 'storefront_cart_items', { method: 'POST', data: ownRow(who) }),
        who,
        `${who === visitor ? '访客' : '邮箱未验证的账号'}写购物车`
      );
    expectDenied(await gateway.rpc(visitor, 'rxdb_caller_grants'), visitor, '访客调用授权函数');
    expect(await grantsOf(gateway, unverified)).toEqual([]);
    expectDenied(await gateway.rpc(unverified, 'storefront_cart_key'), unverified, '邮箱未验证的账号取购物车密钥');
    expect(await gateway.rows(unverified, 'storefront_cart_items')).toEqual([]);

    // AC#17：成员（只读成员知道 A 的用户标识）与 B 按平台关联行的公式（uuid v5）与其他公开的派生规则算出标识，探针都回答不存在
    const guesses = [shop.lamp, shop.bulb].flatMap(product => [
      junctionEntityId({ namespace: 'public', name: 'CartItem' }, [
        { foreignKey: 'userId', id: alice.id, uuid: true },
        { foreignKey: 'productId', id: product.id, uuid: true }
      ]),
      cartRowId(alice.id, product.id),
      createHash('sha256')
        .update(`${alice.id}:${product.id}`)
        .digest('hex')
        .replace(/^(.{8})(.{4})(.{4})(.{4})(.{12}).*$/, '$1-$2-$3-$4-$5')
    ]);
    // 正例：探针对真实的行回答存在（行标识由只交给本人的购物车密钥派生，别人算不出来）
    const real = await gateway.rpc(alice, 'rxdb_existing_ids', {
      p_table: 'storefront_cart_items',
      p_schema: 'public',
      p_ids: aliceRows
    });
    expect(real.status, real.text).toBe(200);
    expect((real.body as string[]).sort()).toEqual([...aliceRows].sort());
    for (const who of [viewer, bob]) {
      const probe = await gateway.rpc(who, 'rxdb_existing_ids', {
        p_table: 'storefront_cart_items',
        p_schema: 'public',
        p_ids: guesses
      });
      expect([probe.status, probe.body], probe.text).toEqual([200, []]);
      const nowhere = randomUUID();
      const baseline = masked(await pushedRewrite(gateway, who, nowhere), nowhere);
      expect(baseline.body, '改写一条不存在的行：按记录被拒').toMatchObject({
        entity_results: [{ status: 'rejected' }]
      });
      for (const guess of guesses)
        expect(masked(await pushedRewrite(gateway, who, guess), guess), `改写 ${guess}`).toEqual(baseline);
    }

    // 安全评审复核：推送入口写下的日志只收调用者自己的购物车。伪造公开商品、工作台订单与别人购物车的删除都被拒，
    // 拉取主干的访客、成员与 B 都拉不到伪造的删除；本人的购物车照常
    for (const [who, entity, bucket, entityId] of [
      [alice, 'PublishedCatalogItem', 'public', shop.lamp.id],
      [unverified, 'PublishedCatalogItem', 'public', shop.bulb.id],
      [alice, 'AdminOrder', teamBucket(workbench), aliceOrder],
      [alice, 'CartItem', userBucket(bob), randomUUID()]
    ] as const) {
      const pushed = await pushedDelete(gateway, who, entity, bucket, entityId);
      expectDenied(pushed, who, `推送伪造 ${entity} 的删除（${bucket}）`);
      expect(errorOf(pushed).message).toContain("caller's own cart");
    }
    const own = await pushedDelete(gateway, alice, 'CartItem', userBucket(alice), randomUUID());
    expect(own.status, own.text).toBe(200);
    expect(own.body).toMatchObject({ changes: 1 });
    for (const product of [shop.lamp, shop.bulb])
      expect(await logTypes(gateway, visitor, 'PublishedCatalogItem', 'public', product.id)).not.toContain('DELETE');
    expect(await logTypes(gateway, admin, 'AdminOrder', teamBucket(workbench), aliceOrder)).not.toContain('DELETE');
    expect(
      await gateway.rows(visitor, `published_catalog_items?id=in.(${shop.lamp.id},${shop.bulb.id})&select=id`)
    ).toHaveLength(2);

    expect(await cartOf(gateway, alice)).toEqual(aliceCart);
    await shop.retire();
  }
);

test(
  '下单与我的订单的绕过界面：内部商品与不存在的标识的拒绝完全相同；单价、数量与明细不合规全部被拒；同一个订单标识重复提交只生成一张，另一个账号用它被拒、读不到；B 读不到 A 的订单副本、读写不到工作台的订单、拉不到工作台分区、取消不了 A 的订单；访客与邮箱未验证的账号下单与取消被拒；以别的账号为发起人被拒；都不生成或改动任何订单（ADMIN-US-286 AC#7、AC#8、AC#9、AC#12、AC#13、AC#23 的绕过界面部分）',
  local,
  async ({ request }) => {
    test.setTimeout(180_000);
    const fixture = await roleFixture(request, 3, 'none', 'current', true);
    const gateway = gatewayOf(request, fixture);
    const { workbench } = fixture;
    const admin = await signIn(fixture, fixture.accounts.admin);
    const alice = await signIn(fixture, fixture.extra[0]);
    const bob = await signIn(fixture, fixture.extra[1]);
    const unverified = await signIn(fixture, fixture.extra[2]);
    await unverify(request, fixture.extra[2]);
    const shop = await openShop(request, gateway, fixture, admin);
    const firstItems = [line(shop.lamp, 2), line(shop.bulb, 1)];
    const aliceId = randomUUID();
    const first = await placeOrder(gateway, alice, firstItems, aliceId);
    expect(first.status, first.text).toBe(200);
    expect(first.body).toMatchObject({ status: 'applied', orderId: aliceId, amount: 203 });
    const bobOrder = await checkout(gateway, bob, [line(shop.bulb, 1)]);
    const snapshot = async () => ({
      ...(await ordersOf(gateway, admin, workbench)),
      alice: await myOrdersOf(gateway, alice),
      bob: await myOrdersOf(gateway, bob)
    });
    const before = await snapshot();
    // 用户订单落在部署的工作台里、来源是用户下单；各人的「我的订单」只有自己的
    expect(before.orders.map(order => [order['id'], order['source'], order['status']]).sort()).toEqual(
      [
        [aliceId, 'customer', 'pending'],
        [bobOrder, 'customer', 'pending']
      ].sort()
    );
    expect(before.alice.map(order => order['id'])).toEqual([aliceId]);
    expect(before.bob.map(order => order['id'])).toEqual([bobOrder]);

    // AC#9：同一个订单标识重复提交只生成一张，回执相同；另一个账号用同一个标识被拒、读不到它
    const again = await placeOrder(gateway, alice, firstItems, aliceId);
    expect([again.status, again.body]).toEqual([200, first.body]);
    expectRefused(await placeOrder(gateway, bob, [line(shop.bulb, 1)], aliceId), ['invalid'], 'B 用 A 的订单标识下单');

    // AC#7：内部商品与不存在的标识，两次的拒绝结果完全相同（只差在提交的标识本身）
    const nowhere = randomUUID();
    const hidden = await placeOrder(gateway, alice, [line(shop.sample, 1)]);
    const missing = await placeOrder(gateway, alice, [
      { productId: nowhere, quantity: 1, unitPrice: shop.sample.price }
    ]);
    expectRefused(hidden, ['unavailable'], '内部商品');
    expect(masked(hidden, shop.sample.id)).toEqual(masked(missing, nowhere));

    // AC#8：单价低于公开售价；数量为 0、负数与超过上限；明细为空与超过上限行数
    const attempts: [string, unknown[]][] = [
      ['单价低于公开售价', [line(shop.lamp, 1, 1)]],
      ['数量为 0', [line(shop.lamp, 0)]],
      ['数量为负', [line(shop.lamp, -1)]],
      ['数量超过上限', [line(shop.lamp, 1000)]],
      ['明细为空', []],
      ['明细超过上限行数', Array.from({ length: 21 }, () => ({ productId: randomUUID(), quantity: 1, unitPrice: 1 }))]
    ];
    for (const [label, items] of attempts)
      expectRefused(await placeOrder(gateway, alice, items), ['invalid', 'price_changed'], label);

    // AC#12：B 读 A 的订单副本、读写工作台的订单与订单项、请求工作台分区的日志与快照、取消 A 的订单
    for (const path of [
      `storefront_my_orders?id=eq.${aliceId}`,
      `storefront_my_orders?userId=eq.${alice.id}`,
      `admin_orders?id=eq.${aliceId}`,
      `admin_orders?teamId=eq.${workbench.teamId}`,
      `admin_order_items?orderId=eq.${aliceId}`
    ])
      expectNone(await gateway.rest(bob, path), bob, `B 读 ${path}`);
    expectDenied(
      await gateway.rest(bob, 'admin_orders', {
        method: 'POST',
        data: { id: randomUUID(), teamId: workbench.teamId, appId: workbench.appId, number: '直写' }
      }),
      bob,
      'B 直写订单表'
    );
    for (const [path, data] of [
      [`admin_orders?id=eq.${aliceId}`, { status: 'cancelled' }],
      [`admin_order_items?orderId=eq.${aliceId}`, { quantity: 99 }],
      [`storefront_my_orders?id=eq.${aliceId}`, { status: 'cancelled' }]
    ] as const) {
      expectNone(await gateway.rest(bob, path, { method: 'PATCH', data }), bob, `B 改 ${path}`);
      expectNone(await gateway.rest(bob, path, { method: 'DELETE' }), bob, `B 删 ${path}`);
    }
    for (const entity of ['AdminOrder', 'AdminOrderItem'])
      await expectBucketDenied(gateway, bob, entity, teamBucket(workbench), 'B');
    await expectBucketDenied(gateway, bob, 'MyOrder', userBucket(alice), 'B');
    expectRefused(await cancelOrder(gateway, bob, aliceId), ['not_found'], 'B 取消 A 的订单');

    // AC#13：访客与邮箱未验证的账号调用下单与取消都被拒
    expectDenied(await placeOrder(gateway, visitor, [line(shop.bulb, 1)]), visitor, '访客下单');
    expectDenied(await cancelOrder(gateway, visitor, aliceId), visitor, '访客取消');
    expectDenied(
      await placeOrder(gateway, unverified, [line(shop.bulb, 1)]),
      unverified,
      '邮箱未验证的账号下单',
      'unauthenticated'
    );
    expectDenied(
      await cancelOrder(gateway, unverified, aliceId),
      unverified,
      '邮箱未验证的账号取消',
      'unauthenticated'
    );

    // AC#23：以另一个账号的会话提交发起人是 A 的下单与取消，原因是发起人不是调用者
    expectDenied(
      await placeOrder(gateway, bob, [line(shop.bulb, 1)], randomUUID(), alice.id),
      bob,
      '以 A 为发起人下单',
      'initiator'
    );
    expectDenied(await cancelOrder(gateway, bob, aliceId, alice.id), bob, '以 A 为发起人取消', 'initiator');

    expect(await snapshot()).toEqual(before);
    await shop.retire();
  }
);
