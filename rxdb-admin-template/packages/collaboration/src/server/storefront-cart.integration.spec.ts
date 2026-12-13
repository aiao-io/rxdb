import { junctionEntityId } from '@aiao/rxdb';
import { createHash, randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { teamAccessScope, type Command, type Identity } from '../model.js';
import { rolePresets } from '../roles.js';
import { assetSchema } from '../schema.testing.js';
import { rerunProductMigrations } from './install.js';
import { readMigrations } from './migrate.js';
import { CollaborationRepository } from './repository.js';
import { registerUsers, startTestDatabase, type TestDatabase } from './test-database.testing.js';

/**
 * ADMIN-US-285 的购物车经平台的推送入口写入：用户端调用 `rxdb_mutations(p_skip_sync = true, p_receipts = true)`（与
 * `RxDBAdapterSupabase` 相同），以调用者身份执行，行级安全与触发器照常生效。
 * - 上限的拒绝（AC#7、AC#18）：超出的改动按记录拒绝，同一批其余的改动照常生效；被拒记录的消息原文能被用户端
 *   （`apps/storefront/src/app/model/notices.ts`）认出是哪一种上限。推送写下的删除同样按记录拒绝，不让整批推送失败。
 * - 探不出别人的购物车（AC#17）：按平台关联行的公式与别的公开规则算出的标识，探针与经推送入口改写的结果都与一条不存在的行相同，
 *   工作台的编辑者（授权函数另交出工作台的 edit）与普通用户 B 都一样。
 * - 重跑产品迁移（AC#14、AC#15）：在定义授权函数与分区函数的每个文件之后暂停，个人分区一直在；连续两次重跑不产生任何变更。
 */
let db: TestDatabase;

const person = (name: string): Identity => ({
  id: randomUUID(),
  email: `${name}-${randomUUID().slice(0, 6)}@example.test`,
  verified: true
});
const products = { lamp: randomUUID(), bulb: randomUUID(), fan: randomUUID() };
const table = 'storefront_cart_items';

type Outcome = { rows: Record<string, unknown>[] } | { error: string; detail?: string; code?: string };
/** 以 PostgREST 的方式扮演登录用户执行一条语句并提交；`pool` 默认是夹具的连接池（AC#14 换成另一条连接）。 */
async function as(who: Identity, sql: string, values: unknown[] = [], pool = db.pool): Promise<Outcome> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SET LOCAL ROLE authenticated');
    await client.query(
      "SELECT set_config('request.jwt.claims', $1, true), set_config('request.jwt.claim.sub', $2, true)",
      [JSON.stringify({ sub: who.id, role: 'authenticated', aud: 'authenticated' }), who.id]
    );
    try {
      const result = await client.query(sql, values);
      await client.query('COMMIT');
      return { rows: result.rows };
    } catch (error) {
      await client.query('ROLLBACK');
      const failure = error as Error & { detail?: string; code?: string };
      return { error: failure.message, detail: failure.detail, code: failure.code };
    }
  } finally {
    client.release();
  }
}
const rows = (outcome: Outcome) => ('rows' in outcome ? outcome.rows : []);
const keyOf = async (who: Identity) =>
  String(rows(await as(who, 'SELECT public.storefront_cart_key() AS key'))[0]['key']);
/** 购物车行标识：由账号自己的购物车密钥与商品派生（与用户端的算法相同：SHA-256 的前 16 字节按 UUID 写出）。 */
const cartRowId = (key: string, productId: string) => {
  const hex = createHash('sha256').update(`${key}:${productId}`).digest('hex');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-8${hex.slice(13, 16)}-a${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
};
const cartOf = async (who: Identity) =>
  (
    await db.pool.query<{ productId: string; quantity: number }>(
      'SELECT "productId"::text, quantity FROM public.storefront_cart_items WHERE "userId" = $1 ORDER BY 1',
      [who.id]
    )
  ).rows;
const sortedCart = (entries: { productId: string; quantity: number }[]) =>
  [...entries].sort((a, b) => a.productId.localeCompare(b.productId));
const writesOf = async (who: Identity) =>
  Number(
    (await db.pool.query('SELECT writes FROM admin_private.cart_writes WHERE user_id = $1', [who.id])).rows[0]?.[
      'writes'
    ] ?? 0
  );
/**
 * 把这个账号的写入计数钉在一个时间窗里：窗口起点放在一小时之后，测试期间的每次写入都落在同一个窗里，跨过整分钟也不会重新计数。
 * `writes` 是窗里已经数过的次数。
 */
const pinWindow = (who: Identity, writes: number) =>
  db.pool.query(
    `INSERT INTO admin_private.cart_writes (user_id, window_start, writes)
     VALUES ($1, pg_catalog.date_trunc('minute', pg_catalog.now()) + interval '1 hour', $2)
     ON CONFLICT (user_id) DO UPDATE SET window_start = EXCLUDED.window_start, writes = EXCLUDED.writes`,
    [who.id, writes]
  );
/** 时间窗过去：窗口起点退到上一分钟，下一次写入重新计数。 */
const windowPassed = (who: Identity) =>
  db.pool.query(
    "UPDATE admin_private.cart_writes SET window_start = pg_catalog.date_trunc('minute', pg_catalog.now()) - interval '1 minute' WHERE user_id = $1",
    [who.id]
  );
const setLimits = (limits: { rows: number; quantity: number; rate: number }) =>
  db.pool.query('UPDATE admin_private.cart_limits SET max_rows = $1, max_quantity = $2, max_writes_per_minute = $3', [
    limits.rows,
    limits.quantity,
    limits.rate
  ]);
const defaultLimits = { rows: 50, quantity: 999, rate: 60 };

/** 一台设备推上来的一批改动（与用户端同一种形状）。 */
interface Batch {
  inserts?: { id: string; productId: string; quantity: number }[];
  updates?: { id: string; quantity: number }[];
  deletes?: string[];
}
let localId = 0;
/** 经平台的推送入口推一批购物车改动：业务写与日志一一配对，`p_skip_sync = true`、`p_receipts = true`，与用户端相同。 */
async function push(who: Identity, batch: Batch, pool = db.pool) {
  const clientId = `cart-spec-${who.id.slice(0, 8)}`;
  const change = (entityId: string, type: string, extra: Record<string, unknown>) => ({
    namespace: 'public',
    entity: 'CartItem',
    schema: 'public',
    table,
    entityId,
    type,
    branchId: 'main',
    clientId,
    localId: ++localId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...extra
  });
  const at = new Date().toISOString();
  const inserts = (batch.inserts ?? []).map(item => ({
    ...item,
    userId: who.id,
    createdAt: at,
    updatedAt: at,
    createdBy: who.id,
    updatedBy: who.id
  }));
  const updates = (batch.updates ?? []).map(item => ({ ...item, updatedAt: at, updatedBy: who.id }));
  const deletes = batch.deletes ?? [];
  const changes = [
    ...inserts.map(item => change(item.id, 'INSERT', { patch: item, inversePatch: null })),
    ...updates.map(item => change(item.id, 'UPDATE', { patch: item, inversePatch: { quantity: 1 } })),
    // 删除的前快照带分区列：行已经不在服务端时（空删除），平台按它给日志定分区
    ...deletes.map(id =>
      change(id, 'DELETE', {
        patch: null,
        inversePatch: { userId: who.id, quantity: 1, rxdb_bucket: `user:${who.id}` }
      })
    )
  ];
  const outcome = await as(
    who,
    'SELECT public.rxdb_mutations($1::jsonb, $2::jsonb, $3::jsonb, true, $4::jsonb, true) AS r',
    [
      JSON.stringify(inserts.length ? [{ schema: 'public', table, data: inserts }] : []),
      JSON.stringify(deletes.length ? [{ schema: 'public', table, ids: deletes }] : []),
      JSON.stringify(changes),
      JSON.stringify(updates.length ? [{ schema: 'public', table, data: updates }] : [])
    ],
    pool
  );
  if ('error' in outcome) return outcome;
  const result = outcome.rows[0]['r'] as { entity_results: Record<string, unknown>[] };
  return {
    receipts: Object.fromEntries(
      result.entity_results.map(receipt => [
        String(receipt['entityId']),
        receipt['status'] === 'applied' ?
          'applied'
        : { code: receipt['code'], reason: receipt['reason'], message: receipt['message'] }
      ])
    )
  };
}

/** 用户端认上限的正则（`notices.ts` 的 cartLimits）：从源码里读出来，迁移改了消息原文这里就对不上。 */
async function storefrontLimitPatterns(): Promise<Map<string, RegExp>> {
  const source = await readFile(
    new URL('../../../../apps/storefront/src/app/model/notices.ts', import.meta.url),
    'utf8'
  );
  const found = [...source.matchAll(/\[\/(.+?)\/, '(notice\.cart\.\w+)'\]/g)];
  return new Map(found.map(match => [match[2], new RegExp(match[1])]));
}
/** 用户端按消息原文认出的上限：词条键与上限值；认不出时为 null。 */
const recognised = (patterns: Map<string, RegExp>, message: string) => {
  for (const [key, pattern] of patterns) {
    const limit = pattern.exec(message)?.[1];
    if (limit) return { key, limit: Number(limit) };
  }
  return null;
};

/** 一个工作台：初始管理员建起，`editor` 经邀请以编辑者加入；返回工作台的作用域键。 */
async function workbenchWithEditor(admin: Identity, editor: Identity): Promise<string> {
  const workspace = { teamId: randomUUID(), appId: 'assets' };
  const repository = new CollaborationRepository(db.pool);
  await repository.initialize({ ...workspace, name: 'probe', bootstrapKey: randomUUID(), admin, schema: assetSchema });
  const op = (actor: Identity, data: Record<string, unknown>) =>
    repository.operation(actor, workspace.teamId, workspace.appId, { operationId: randomUUID(), ...data } as Command);
  const id = randomUUID();
  await op(admin, {
    type: 'invite',
    id,
    email: editor.email,
    permissions: rolePresets.editor,
    tokenHash: `t-${id}`,
    expiresAt: Date.now() + 3600000,
    expectedVersion: 0
  });
  await op(editor, { type: 'accept_invite', id, tokenHash: `t-${id}` });
  return teamAccessScope(workspace);
}

beforeAll(async () => {
  db = await startTestDatabase({ name: 'admin-storefront-cart', poolSize: 6 });
}, 180_000);
afterAll(async () => {
  await db?.stop();
});

describe('经平台的推送入口写购物车：上限按记录拒绝（AC#7、AC#18）', () => {
  it('超出行数、单行数量与写入频率的改动按记录拒绝，消息原文能被用户端认出是哪一种上限；同一批其余的改动照常生效', async () => {
    const patterns = await storefrontLimitPatterns();
    expect([...patterns.keys()].sort()).toEqual(['notice.cart.quantity', 'notice.cart.rate', 'notice.cart.rows']);
    const shopper = person('cart-limits');
    await registerUsers(db, [shopper]);
    const key = await keyOf(shopper);
    const id = (product: string) => cartRowId(key, product);
    await setLimits({ rows: 2, quantity: 5, rate: 4 });
    try {
      await pinWindow(shopper, 0);
      const rowsLimit = await push(shopper, {
        inserts: [
          { id: id(products.lamp), productId: products.lamp, quantity: 1 },
          { id: id(products.bulb), productId: products.bulb, quantity: 1 },
          { id: id(products.fan), productId: products.fan, quantity: 1 }
        ]
      });
      expect(rowsLimit).toEqual({
        receipts: {
          [id(products.lamp)]: 'applied',
          [id(products.bulb)]: 'applied',
          [id(products.fan)]: { code: '42501', reason: 'denied', message: 'cart can hold at most 2 items' }
        }
      });
      const quantityLimit = await push(shopper, {
        updates: [
          { id: id(products.lamp), quantity: 6 },
          { id: id(products.bulb), quantity: 2 }
        ]
      });
      expect(quantityLimit).toEqual({
        receipts: {
          [id(products.lamp)]: { code: '42501', reason: 'denied', message: 'cart quantity must be between 1 and 5' },
          [id(products.bulb)]: 'applied'
        }
      });
      const rateLimit = await push(shopper, {
        updates: [
          { id: id(products.lamp), quantity: 2 },
          { id: id(products.bulb), quantity: 3 }
        ]
      });
      expect(rateLimit).toEqual({
        receipts: {
          [id(products.lamp)]: 'applied',
          [id(products.bulb)]: { code: '42501', reason: 'denied', message: 'cart writes are limited to 4 per minute' }
        }
      });
      expect(await cartOf(shopper)).toEqual(
        sortedCart([
          { productId: products.lamp, quantity: 2 },
          { productId: products.bulb, quantity: 2 }
        ])
      );
      expect(recognised(patterns, 'cart can hold at most 2 items')).toEqual({ key: 'notice.cart.rows', limit: 2 });
      expect(recognised(patterns, 'cart quantity must be between 1 and 5')).toEqual({
        key: 'notice.cart.quantity',
        limit: 5
      });
      expect(recognised(patterns, 'cart writes are limited to 4 per minute')).toEqual({
        key: 'notice.cart.rate',
        limit: 4
      });
      // 时间窗过去之后，被拒的那一处照常同步
      await windowPassed(shopper);
      expect(await push(shopper, { updates: [{ id: id(products.bulb), quantity: 3 }] })).toEqual({
        receipts: { [id(products.bulb)]: 'applied' }
      });
    } finally {
      await setLimits(defaultLimits);
    }
  });

  it('推送的删除越过写入频率：被删的那一条按记录拒绝，同一批的修改照常生效，整批推送不失败', async () => {
    const shopper = person('cart-delete-rate');
    await registerUsers(db, [shopper]);
    const key = await keyOf(shopper);
    const [x, y] = [cartRowId(key, products.lamp), cartRowId(key, products.bulb)];
    await push(shopper, {
      inserts: [
        { id: x, productId: products.lamp, quantity: 1 },
        { id: y, productId: products.bulb, quantity: 1 }
      ]
    });
    await setLimits({ rows: 50, quantity: 999, rate: 3 });
    try {
      await pinWindow(shopper, 2);
      expect(await push(shopper, { updates: [{ id: y, quantity: 2 }], deletes: [x] })).toEqual({
        receipts: {
          [y]: 'applied',
          [x]: { code: '42501', reason: 'denied', message: 'cart writes are limited to 3 per minute' }
        }
      });
      expect(await cartOf(shopper)).toEqual(
        sortedCart([
          { productId: products.lamp, quantity: 1 },
          { productId: products.bulb, quantity: 2 }
        ])
      );
      expect(await writesOf(shopper)).toBe(3);
      // 时间窗过去之后，被拒的删除照常生效；删除只数一次
      await windowPassed(shopper);
      expect(await push(shopper, { deletes: [x] })).toEqual({ receipts: { [x]: 'applied' } });
      expect(await cartOf(shopper)).toEqual([{ productId: products.bulb, quantity: 2 }]);
      expect(await writesOf(shopper)).toBe(1);
    } finally {
      await setLimits(defaultLimits);
    }
  });

  it('一批两处修改、两处删除，上限是 3：新的时间窗里前三处生效、第四处按记录拒绝，重推一次之后全部生效', async () => {
    const shopper = person('cart-mixed-rate');
    await registerUsers(db, [shopper]);
    const key = await keyOf(shopper);
    const ids = [products.lamp, products.bulb, products.fan, randomUUID()].map(product => ({
      product,
      id: cartRowId(key, product)
    }));
    await push(shopper, { inserts: ids.map(({ id, product }) => ({ id, productId: product, quantity: 1 })) });
    await setLimits({ rows: 50, quantity: 999, rate: 3 });
    try {
      await pinWindow(shopper, 0);
      const first = await push(shopper, {
        updates: [
          { id: ids[0].id, quantity: 2 },
          { id: ids[1].id, quantity: 2 }
        ],
        deletes: [ids[2].id, ids[3].id]
      });
      expect(first).toEqual({
        receipts: {
          [ids[0].id]: 'applied',
          [ids[1].id]: 'applied',
          [ids[2].id]: 'applied',
          [ids[3].id]: { code: '42501', reason: 'denied', message: 'cart writes are limited to 3 per minute' }
        }
      });
      await windowPassed(shopper);
      expect(await push(shopper, { deletes: [ids[3].id] })).toEqual({ receipts: { [ids[3].id]: 'applied' } });
      expect(await cartOf(shopper)).toEqual(
        sortedCart([
          { productId: ids[0].product, quantity: 2 },
          { productId: ids[1].product, quantity: 2 }
        ])
      );
    } finally {
      await setLimits(defaultLimits);
    }
  });

  it('推送删除一条已经不在的行（空删除）：照常回执生效并计入写入次数；超出「每分钟上限加行数上限」的整批推送被拒（只有滥用走得到）', async () => {
    const shopper = person('cart-empty-delete');
    await registerUsers(db, [shopper]);
    await setLimits({ rows: 2, quantity: 999, rate: 3 });
    try {
      await pinWindow(shopper, 3);
      const gone = [randomUUID(), randomUUID(), randomUUID()];
      expect(await push(shopper, { deletes: [gone[0], gone[1]] })).toEqual({
        receipts: { [gone[0]]: 'applied', [gone[1]]: 'applied' }
      });
      expect(await writesOf(shopper)).toBe(5);
      const abuse = await push(shopper, { deletes: [gone[2]] });
      expect(abuse).toMatchObject({ code: '42501', detail: 'cart-rate' });
      expect(await writesOf(shopper)).toBe(5);
      const { rows: logged } = await db.pool.query(
        'SELECT "entityId" FROM public.rxdb_change WHERE entity = $1 AND bucket = $2 ORDER BY id',
        ['CartItem', `user:${shopper.id}`]
      );
      expect(logged.map(row => row['entityId'])).toEqual([gone[0], gone[1]]);
    } finally {
      await setLimits(defaultLimits);
    }
  });
});

describe('探不出别人的购物车（AC#17）', () => {
  it('成员与 B 由 A 的用户标识与公开商品按平台关联行的公式与别的公开规则算出标识：探针回答不存在，经推送入口改写与改写一条不存在的行结果相同，A 的购物车不变', async () => {
    const [alice, bob] = [person('probe-alice'), person('probe-bob')];
    const [admin, editor] = [person('probe-admin'), person('probe-editor')];
    await registerUsers(db, [alice, bob, admin, editor]);
    // 成员：工作台的编辑者，授权函数交出工作台的 edit（另有自己的个人分区）
    const workbench = await workbenchWithEditor(admin, editor);
    expect(rows(await as(editor, 'SELECT scope, permissions FROM public.rxdb_caller_grants()'))).toEqual([
      { scope: workbench, permissions: [...rolePresets.editor] },
      { scope: `user:${editor.id}`, permissions: ['read', 'edit'] }
    ]);
    const aliceKey = await keyOf(alice);
    await push(alice, {
      inserts: [products.lamp, products.bulb].map(product => ({
        id: cartRowId(aliceKey, product),
        productId: product,
        quantity: 1
      }))
    });
    const before = await cartOf(alice);
    const formulas = (productId: string) => [
      ...['CartItem', table].map(name =>
        junctionEntityId({ namespace: 'public', name }, [
          { foreignKey: 'userId', id: alice.id, uuid: true },
          { foreignKey: 'productId', id: productId, uuid: true }
        ])
      ),
      createHash('sha256')
        .update(`${alice.id}:${productId}`)
        .digest('hex')
        .replace(/^(.{8})(.{4})(.{4})(.{4})(.{12}).*$/, '$1-$2-$3-$4-$5')
    ];
    const guesses = Object.values(products).flatMap(formulas);
    const probe = async (who: Identity, ids: string[]) =>
      rows(await as(who, "SELECT public.rxdb_existing_ids($1, 'public', $2::text[]) AS ids", [table, ids]))[0]?.['ids'];
    // 对照：探针本身看得到 A 的行，只是按公开规则算出的标识都不是 A 的行
    const real = cartRowId(aliceKey, products.lamp);
    const nowhere = randomUUID();
    const shape = (outcome: Awaited<ReturnType<typeof push>>, entityId: string) =>
      JSON.stringify(outcome).replaceAll(entityId, '<id>');
    for (const who of [editor, bob]) {
      expect(await probe(who, guesses)).toEqual([]);
      expect(await probe(who, [real])).toEqual([real]);
      // 经推送入口（带逐实体回执）改写：每个猜出的标识与一条不存在的行逐字相同，都按记录被拒
      const missing = await push(who, { updates: [{ id: nowhere, quantity: 9 }] });
      expect(missing).toMatchObject({ receipts: { [nowhere]: { code: expect.any(String) } } });
      for (const guess of guesses)
        expect(shape(await push(who, { updates: [{ id: guess, quantity: 9 }] }), guess)).toBe(shape(missing, nowhere));
    }
    expect(await cartOf(alice)).toEqual(before);
  });
});

// 这两条要全量重跑产品迁移（一条逐个文件暂停），机器忙时远超默认的 20 秒
describe('重跑产品迁移（AC#14、AC#15）', () => {
  it('在定义授权函数与分区函数的每个文件提交之后暂停：另一条连接上邮箱已验证的用户都得到自己的个人分区，写一行购物车成功', async () => {
    const shopper = person('cart-rerun');
    await registerUsers(db, [shopper]);
    const key = await keyOf(shopper);
    const watcher = new pg.Pool({ ...db.connection, user: 'postgres', max: 2 });
    try {
      const defining = /CREATE OR REPLACE FUNCTION public\.rxdb_caller_(grants|buckets)\(/;
      const migrations = await readMigrations();
      const pauses = migrations.filter(migration => defining.test(migration.sql)).map(migration => migration.name);
      expect(pauses).toEqual(
        expect.arrayContaining(['202611290001_rxdb_caller_grants.sql', '202612130281_caller_buckets.sql'])
      );
      const own = { scope: `user:${shopper.id}`, permissions: ['read', 'edit'] };
      let quantity = 0;
      for (const migration of migrations) {
        await db.pool.query(migration.sql);
        if (!pauses.includes(migration.name)) continue;
        const where = `重跑到 ${migration.name}`;
        expect(
          rows(await as(shopper, 'SELECT scope, permissions FROM public.rxdb_caller_grants()', [], watcher)),
          where
        ).toEqual([own]);
        expect(
          rows(await as(shopper, 'SELECT public.rxdb_caller_buckets() AS b', [], watcher))[0]['b'],
          where
        ).toContain(own.scope);
        quantity += 1;
        const written = await push(
          shopper,
          { inserts: [{ id: cartRowId(key, products.lamp), productId: products.lamp, quantity }] },
          watcher
        );
        expect(written, where).toEqual({ receipts: { [cartRowId(key, products.lamp)]: 'applied' } });
      }
      expect(await cartOf(shopper)).toEqual([{ productId: products.lamp, quantity }]);
    } finally {
      await watcher.end();
    }
  }, 180_000);

  it('有购物车行与日志的库连续两次执行产品迁移：购物车、同步登记表、已有日志的内容与时间戳、密钥与上限都不变，没有新日志', async () => {
    const snapshot = async () => {
      const read = async (sql: string) => (await db.pool.query<{ row: string }>(sql)).rows.map(row => row.row);
      return {
        cart: await read('SELECT t::text AS row FROM public.storefront_cart_items t ORDER BY id'),
        registration: await read("SELECT t::text AS row FROM public.rxdb_sync_entity t WHERE entity = 'CartItem'"),
        logs: await read("SELECT t::text AS row FROM public.rxdb_change t WHERE entity = 'CartItem' ORDER BY id"),
        history: await read(
          "SELECT t::text AS row FROM public.rxdb_change_history t WHERE entity = 'CartItem' ORDER BY id"
        ),
        keys: await read('SELECT t::text AS row FROM admin_private.cart_keys t ORDER BY user_id'),
        limits: await read('SELECT t::text AS row FROM admin_private.cart_limits t'),
        writes: await read('SELECT t::text AS row FROM admin_private.cart_writes t ORDER BY user_id')
      };
    };
    const before = await snapshot();
    expect(before.cart.length).toBeGreaterThan(0);
    expect(before.logs.length).toBeGreaterThan(0);
    for (let round = 0; round < 2; round++) await rerunProductMigrations(db.pool);
    expect(await snapshot()).toEqual(before);
  }, 180_000);
});
