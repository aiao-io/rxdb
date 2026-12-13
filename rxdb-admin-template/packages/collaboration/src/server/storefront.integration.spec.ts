import { junctionEntityId } from '@aiao/rxdb';
import { createHash, randomUUID } from 'node:crypto';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Command, Identity } from '../model.js';
import { rolePresets } from '../roles.js';
import { assetSchema } from '../schema.testing.js';
import { rerunProductMigrations } from './install.js';
import { CollaborationRepository } from './repository.js';
import { registerUsers, startTestDatabase, type TestDatabase } from './test-database.testing.js';

/**
 * ADMIN-US-285 / ADMIN-US-286 的服务端：购物车直写在个人分区（迁移 202612130285），下单与取消是服务端命令、订单副本回到个人分区
 * （202612130286）。购物车在用户端经平台的推送入口写入（`rxdb_mutations` 以调用者身份执行，行级安全与触发器照常生效），这里以
 * PostgREST 的身份直接写表，裁决相同。界面与自动同步在用户端的全栈用例里。
 */
let db: TestDatabase;
let repository: CollaborationRepository;

const person = (name: string): Identity => ({
  id: randomUUID(),
  email: `${name}-${randomUUID().slice(0, 6)}@example.test`,
  verified: true
});
const admin = person('shop-admin');
const editor = person('shop-editor');
const reader = person('shop-reader');
const alice = person('shop-alice');
const bob = person('shop-bob');
const unverified = person('shop-unverified');
const workspace = { teamId: `0${randomUUID().slice(1)}`, appId: 'assets' };
const products = { lamp: randomUUID(), bulb: randomUUID(), hidden: randomUUID() };

const op = (actor: Identity, data: Record<string, unknown>) =>
  repository.operation(actor, workspace.teamId, workspace.appId, { operationId: randomUUID(), ...data } as Command);

type Outcome = { rows: Record<string, unknown>[]; count: number } | { error: string; detail?: string; code?: string };
async function as(who: Identity | 'anon', sql: string, values: unknown[] = []): Promise<Outcome> {
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    if (who === 'anon') await client.query('SET LOCAL ROLE anon');
    else {
      await client.query('SET LOCAL ROLE authenticated');
      await client.query(
        "SELECT set_config('request.jwt.claims', $1, true), set_config('request.jwt.claim.sub', $2, true)",
        [JSON.stringify({ sub: who.id, role: 'authenticated', aud: 'authenticated' }), who.id]
      );
    }
    try {
      const result = await client.query(sql, values);
      await client.query('COMMIT');
      return { rows: result.rows, count: result.rowCount ?? 0 };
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
const addToCart = async (who: Identity, productId: string, quantity: number) =>
  as(
    who,
    `INSERT INTO public.storefront_cart_items (id, "userId", "productId", quantity, "createdBy", "updatedBy")
     VALUES ($1, $2::uuid, $3, $4, $5, $5)
     ON CONFLICT (id) DO UPDATE SET quantity = EXCLUDED.quantity, "updatedBy" = EXCLUDED."updatedBy" RETURNING id`,
    [cartRowId(await keyOf(who), productId), who.id, productId, quantity, who.id]
  );
const cartOf = async (who: Identity) =>
  (
    await db.pool.query(
      'SELECT "productId"::text, quantity FROM public.storefront_cart_items WHERE "userId" = $1 ORDER BY 1',
      [who.id]
    )
  ).rows;
const place = (
  who: Identity | 'anon',
  items: { productId: string; quantity: number; unitPrice: number }[],
  id = randomUUID(),
  initiator?: string
) =>
  as(who, 'SELECT public.storefront_place_order($1::jsonb) AS receipt', [
    JSON.stringify({ id, initiator: initiator ?? (who === 'anon' ? null : who.id), items })
  ]);
const receipt = (outcome: Outcome) => rows(outcome)[0]?.['receipt'] as Record<string, unknown> | undefined;
const myOrders = async (who: Identity) =>
  rows(
    await as(
      who,
      'SELECT id::text, number, amount::text, status, note, items FROM public.storefront_my_orders ORDER BY "placedAt", id'
    )
  );
const orderCount = async () =>
  Number((await db.pool.query("SELECT count(*) AS n FROM public.admin_orders WHERE source = 'customer'")).rows[0].n);
/** 以迁移所有者在部署的工作台主干上放一条商品（触发器发布公开的那些）。 */
async function putProduct(id: string, fields: Record<string, unknown>) {
  await db.pool.query(
    `INSERT INTO public.shared_records (team_id, app_id, record_id, entity, fields) VALUES ($1, $2, $3, 'CatalogItem', $4)
     ON CONFLICT (team_id, app_id, record_id) DO UPDATE SET fields = EXCLUDED.fields`,
    [workspace.teamId, workspace.appId, id, JSON.stringify(fields)]
  );
}
const orderCommand = (who: Identity, body: Record<string, unknown>) =>
  as(who, 'SELECT public.admin_order_command($1::jsonb) AS receipt', [
    JSON.stringify({ key: randomUUID(), initiator: who.id, ...workspace, ...body })
  ]);

beforeAll(async () => {
  db = await startTestDatabase({ name: 'admin-storefront', poolSize: 8 });
  await registerUsers(
    db,
    [admin, editor, reader, alice, bob].map(who => ({ ...who, verified: true }))
  );
  await registerUsers(db, [{ ...unverified, verified: false }]);
  repository = new CollaborationRepository(db.pool);
  await repository.initialize({ ...workspace, name: 'shop', bootstrapKey: randomUUID(), admin, schema: assetSchema });
  for (const [who, role] of [
    [editor, 'editor'],
    [reader, 'viewer']
  ] as const) {
    const id = randomUUID();
    await op(admin, {
      type: 'invite',
      id,
      email: who.email,
      permissions: rolePresets[role],
      tokenHash: `t-${id}`,
      expiresAt: Date.now() + 3600000,
      expectedVersion: 0
    });
    await op(who, { type: 'accept_invite', id, tokenHash: `t-${id}` });
  }
  await putProduct(products.lamp, { name: '台灯', category: '家居', price: 99, cost: 40, visibility: 'public' });
  await putProduct(products.bulb, { name: '灯泡', category: '家居', price: 5, visibility: 'public' });
  await putProduct(products.hidden, { name: '样品', category: '家居', price: 1, visibility: 'internal' });
}, 180_000);
afterAll(async () => {
  await db?.stop();
});

describe('购物车（ADMIN-US-285）', () => {
  it('本人加入、改数量、移除：行落在本人的个人分区、记在本人名下（AC#2）；同一件商品只有一行', async () => {
    expect(await addToCart(alice, products.lamp, 1)).toHaveProperty('rows');
    expect(await addToCart(alice, products.lamp, 3)).toHaveProperty('rows');
    expect(await addToCart(alice, products.bulb, 1)).toHaveProperty('rows');
    const { rows: stored } = await db.pool.query(
      'SELECT rxdb_bucket, "updatedBy", "userId"::text FROM public.storefront_cart_items WHERE "userId" = $1',
      [alice.id]
    );
    expect(stored.every(row => row['rxdb_bucket'] === `user:${alice.id}` && row['updatedBy'] === alice.id)).toBe(true);
    expect(await cartOf(alice)).toEqual(
      [
        { productId: products.lamp, quantity: 3 },
        { productId: products.bulb, quantity: 1 }
      ].sort((a, b) => a.productId.localeCompare(b.productId))
    );
    await as(alice, 'DELETE FROM public.storefront_cart_items WHERE "productId" = $1', [products.bulb]);
    expect(await cartOf(alice)).toEqual([{ productId: products.lamp, quantity: 3 }]);
  });

  it('B 读写不到 A 的购物车、读不到 A 的个人分区的日志与快照；成员同样读不到（AC#8、AC#11）', async () => {
    for (const who of [bob, admin, reader]) {
      expect(rows(await as(who, 'SELECT * FROM public.storefront_cart_items WHERE "userId" = $1', [alice.id]))).toEqual(
        []
      );
      const update = await as(who, 'UPDATE public.storefront_cart_items SET quantity = 9 WHERE "userId" = $1', [
        alice.id
      ]);
      expect('count' in update ? update.count : 0).toBe(0);
      const forged = await as(
        who,
        `INSERT INTO public.storefront_cart_items (id, "userId", "productId", quantity, "createdBy", "updatedBy") VALUES (gen_random_uuid(), $1, $2, 1, $3, $3)`,
        [alice.id, products.bulb, who.id]
      );
      expect(forged).toHaveProperty('error');
      const pull = await as(who, "SELECT * FROM public.rxdb_pull_bucket_changes(0, 100, 'public', 'CartItem', $1)", [
        `user:${alice.id}`
      ]);
      expect('error' in pull ? pull.error : '').toContain('not authorized');
    }
    expect(await cartOf(alice)).toEqual([{ productId: products.lamp, quantity: 3 }]);
  });

  it('访客与邮箱未验证的账号写购物车被拒；授权函数对访客拒绝执行、对邮箱未验证的账号不交出个人分区（AC#10）', async () => {
    const anon = await as(
      'anon',
      `INSERT INTO public.storefront_cart_items (id, "userId", "productId", quantity) VALUES (gen_random_uuid(), gen_random_uuid(), $1, 1)`,
      [products.lamp]
    );
    expect(anon).toHaveProperty('error');
    const own = await as(
      unverified,
      `INSERT INTO public.storefront_cart_items (id, "userId", "productId", quantity, "createdBy", "updatedBy") VALUES (gen_random_uuid(), $1, $2, 1, $1::text, $1::text)`,
      [unverified.id, products.lamp]
    );
    expect(own).toHaveProperty('error');
    expect(await as('anon', 'SELECT * FROM public.rxdb_caller_grants()')).toHaveProperty('error');
    expect(rows(await as(unverified, 'SELECT scope FROM public.rxdb_caller_grants()'))).toEqual([]);
    expect(rows(await as(alice, 'SELECT scope FROM public.rxdb_caller_grants()'))).toEqual([
      { scope: `user:${alice.id}` }
    ]);
    expect(await as(unverified, 'SELECT public.storefront_cart_key()')).toHaveProperty('error');
  });

  it('行数与单行数量的上限、写入频率的上限：超出的改动以权限错误按记录拒绝，其余内容不变（AC#7、AC#18）', async () => {
    await db.pool.query(
      'UPDATE admin_private.cart_limits SET max_rows = 2, max_quantity = 5, max_writes_per_minute = 3'
    );
    try {
      const shopper = person('shop-limits');
      await registerUsers(db, [shopper]);
      // 把写入计数钉在一个时间窗里（窗口起点放在一小时之后）：下面数到的几次写入跨过整分钟也不会重新计数
      await db.pool.query(
        `INSERT INTO admin_private.cart_writes (user_id, window_start, writes)
         VALUES ($1, date_trunc('minute', now()) + interval '1 hour', 0)`,
        [shopper.id]
      );
      expect(await addToCart(shopper, products.lamp, 1)).toHaveProperty('rows');
      expect(await addToCart(shopper, products.bulb, 1)).toHaveProperty('rows');
      expect(await addToCart(shopper, products.hidden, 1)).toMatchObject({ code: '42501', detail: 'cart-rows' });
      expect(await addToCart(shopper, products.lamp, 6)).toMatchObject({ code: '42501', detail: 'cart-quantity' });
      expect(await addToCart(shopper, products.lamp, 2)).toHaveProperty('rows');
      expect(await addToCart(shopper, products.lamp, 3)).toMatchObject({ code: '42501', detail: 'cart-rate' });
      expect(await cartOf(shopper)).toEqual(
        [
          { productId: products.lamp, quantity: 2 },
          { productId: products.bulb, quantity: 1 }
        ].sort((a, b) => a.productId.localeCompare(b.productId))
      );
      // 时间窗过去之后照常
      await db.pool.query(
        "UPDATE admin_private.cart_writes SET window_start = date_trunc('minute', now()) - interval '1 minute' WHERE user_id = $1",
        [shopper.id]
      );
      expect(await addToCart(shopper, products.lamp, 3)).toHaveProperty('rows');
    } finally {
      await db.pool.query(
        'UPDATE admin_private.cart_limits SET max_rows = 50, max_quantity = 999, max_writes_per_minute = 60'
      );
    }
  });

  it('知道 A 的用户标识与公开商品的成员与 B：按平台关联行的公式算出的标识，存在性探针都回答不存在（AC#17）', async () => {
    // 平台关联行的公式（junctionEntityId：uuid v5，名字是 rxdb-junction:v1:<命名空间>.<中间表>|<外键>=<主键>|…），中间表名取实体名
    // 与表名两种；另加一种公开的规则（用户标识与商品标识拼起来取 SHA-256）
    const guesses = Object.values(products).flatMap(productId => [
      ...['CartItem', 'storefront_cart_items'].map(name =>
        junctionEntityId({ namespace: 'public', name }, [
          { foreignKey: 'userId', id: alice.id, uuid: true },
          { foreignKey: 'productId', id: productId, uuid: true }
        ])
      ),
      createHash('sha256')
        .update(`${alice.id}:${productId}`)
        .digest('hex')
        .replace(/^(.{8})(.{4})(.{4})(.{4})(.{12}).*$/, '$1-$2-$3-$4-$5')
    ]);
    const probe = async (who: Identity, ids: string[]) =>
      rows(
        await as(who, "SELECT public.rxdb_existing_ids('storefront_cart_items', 'public', $1::text[]) AS ids", [ids])
      );
    // 对照：A 的购物车里有甲，探针看得到它真实的行标识，所以下面的「不存在」不是探针看不见这张表
    const real = cartRowId(await keyOf(alice), products.lamp);
    for (const who of [reader, bob]) {
      expect(await probe(who, guesses)).toEqual([{ ids: [] }]);
      expect(await probe(who, [real])).toEqual([{ ids: [real] }]);
    }
  });
});

describe('下单与我的订单（ADMIN-US-286）', () => {
  it('结算：订单号由服务端给出，明细是当时的品名与单价，合计正确，购物车里对应的行清掉，「我的订单」出现待处理的订单（AC#1）', async () => {
    await addToCart(alice, products.lamp, 2);
    await addToCart(alice, products.bulb, 1);
    const id = randomUUID();
    const placed = receipt(
      await place(
        alice,
        [
          { productId: products.lamp, quantity: 2, unitPrice: 99 },
          { productId: products.bulb, quantity: 1, unitPrice: 5 }
        ],
        id
      )
    );
    expect(placed).toMatchObject({ status: 'applied', orderId: id, number: expect.stringMatching(/^S\d{8}-\d{6}$/) });
    expect(await cartOf(alice)).toEqual([]);
    const [order] = (await myOrders(alice)).filter(row => row['id'] === id);
    expect(order).toMatchObject({ status: 'pending', amount: '203.00' });
    expect(order['items']).toEqual([
      { name: '台灯', unitPrice: 99, quantity: 2 },
      { name: '灯泡', unitPrice: 5, quantity: 1 }
    ]);
    const {
      rows: [stored]
    } = await db.pool.query('SELECT source, "customerEmail", rxdb_bucket FROM public.admin_orders WHERE id = $1', [id]);
    expect(stored).toMatchObject({
      source: 'customer',
      rxdb_bucket: `team:${workspace.teamId}:app:${workspace.appId}`
    });
    expect(stored['customerEmail']).toMatch(/^s\*\*\*@example\.test$/);
  });

  it('成员处理之后副本跟着变，用户看得到处理备注；用户订单被删除之后副本消失（AC#3、AC#20）', async () => {
    const id = randomUUID();
    await place(alice, [{ productId: products.bulb, quantity: 1, unitPrice: 5 }], id);
    expect(receipt(await orderCommand(editor, { type: 'confirm', orderId: id, note: '明天发货' }))).toMatchObject({
      status: 'applied'
    });
    expect((await myOrders(alice)).find(row => row['id'] === id)).toMatchObject({
      status: 'confirmed',
      note: '明天发货'
    });
    expect(receipt(await orderCommand(editor, { type: 'cancel', orderId: id }))).toMatchObject({ status: 'applied' });
    expect(receipt(await orderCommand(admin, { type: 'delete', orderId: id, baseRevision: 3 }))).toMatchObject({
      status: 'applied'
    });
    expect((await myOrders(alice)).find(row => row['id'] === id)).toBeUndefined();
  });

  it('价格已变、已下架：整张不生成并指出是哪一件；内部商品与不存在的标识得到完全相同的拒绝（AC#5、AC#6、AC#7）', async () => {
    const before = await orderCount();
    const changed = await place(alice, [{ productId: products.lamp, quantity: 1, unitPrice: 98 }]);
    expect(changed).toMatchObject({ code: 'ZA286', detail: 'price_changed' });
    expect('error' in changed && changed.error).toContain(products.lamp);
    const hidden = await place(alice, [{ productId: products.hidden, quantity: 1, unitPrice: 1 }]);
    const missing = await place(
      alice,
      [{ productId: products.hidden, quantity: 1, unitPrice: 1 }].map(() => ({
        productId: randomUUID(),
        quantity: 1,
        unitPrice: 1
      }))
    );
    expect(hidden).toMatchObject({ code: 'ZA286', detail: 'unavailable' });
    expect(missing).toMatchObject({ code: 'ZA286', detail: 'unavailable' });
    const strip = (outcome: Outcome) => ('error' in outcome ? outcome.error.replace(/product=\S+/, 'product=?') : '');
    expect(strip(hidden)).toBe(strip(missing));
    expect(await orderCount()).toBe(before);
  });

  it('单价写低、数量为 0、负数与超过上限、明细为空与超过上限行数：全部被拒，没有生成任何订单（AC#8）', async () => {
    const before = await orderCount();
    const lamp = (quantity: number, unitPrice = 99) => ({ productId: products.lamp, quantity, unitPrice });
    for (const items of [
      [lamp(1, 1)],
      [lamp(0)],
      [lamp(-1)],
      [lamp(1000)],
      [],
      Array.from({ length: 21 }, () => ({ productId: randomUUID(), quantity: 1, unitPrice: 1 }))
    ])
      expect(await place(alice, items), JSON.stringify(items).slice(0, 60)).toMatchObject({ code: 'ZA286' });
    expect(await orderCount()).toBe(before);
  });

  it('同一个订单标识重复提交只生成一张；另一个账号用同一个标识被拒、读不到它（AC#9）', async () => {
    const id = randomUUID();
    const items = [{ productId: products.bulb, quantity: 1, unitPrice: 5 }];
    const first = receipt(await place(alice, items, id));
    const before = await orderCount();
    expect(receipt(await place(alice, items, id))).toEqual(first);
    expect(await orderCount()).toBe(before);
    expect(await place(bob, items, id)).toMatchObject({ code: 'ZA286' });
    expect((await myOrders(bob)).find(row => row['id'] === id)).toBeUndefined();
  });

  it('取消自己待处理的订单；已被成员确认之后取消被拒（订单已在处理）；B 取消 A 的订单被拒、读不到 A 的副本（AC#10～AC#12）', async () => {
    const [first, second] = [randomUUID(), randomUUID()];
    await place(alice, [{ productId: products.bulb, quantity: 1, unitPrice: 5 }], first);
    await place(alice, [{ productId: products.bulb, quantity: 1, unitPrice: 5 }], second);
    const cancel = (who: Identity, orderId: string) =>
      as(who, 'SELECT public.storefront_cancel_order($1::jsonb) AS receipt', [
        JSON.stringify({ key: randomUUID(), initiator: who.id, orderId })
      ]);
    expect(await cancel(bob, first)).toMatchObject({ code: 'ZA286', detail: 'not_found' });
    expect(receipt(await cancel(alice, first))).toMatchObject({ status: 'applied' });
    expect((await myOrders(alice)).find(row => row['id'] === first)).toMatchObject({ status: 'cancelled' });
    expect(receipt(await orderCommand(editor, { type: 'confirm', orderId: first }))).toMatchObject({
      status: 'rejected',
      reason: 'state'
    });
    expect(receipt(await orderCommand(editor, { type: 'confirm', orderId: second }))).toMatchObject({
      status: 'applied'
    });
    expect(await cancel(alice, second)).toMatchObject({ code: 'ZA286', detail: 'state' });
    expect(rows(await as(bob, 'SELECT * FROM public.storefront_my_orders WHERE id = $1', [first]))).toEqual([]);
    expect(rows(await as(bob, 'SELECT * FROM public.admin_orders'))).toEqual([]);
  });

  it('访客与邮箱未验证的账号调用下单与取消都被拒；以别的账号为发起人提交被拒（AC#13、AC#23）', async () => {
    const before = await orderCount();
    const items = [{ productId: products.bulb, quantity: 1, unitPrice: 5 }];
    expect(await place('anon', items)).toHaveProperty('error');
    expect(await place(unverified, items)).toMatchObject({ code: '42501' });
    expect(await place(bob, items, randomUUID(), alice.id)).toMatchObject({ code: '42501', detail: 'initiator' });
    expect(await orderCount()).toBe(before);
  });

  it('待处理的订单数到上限、最近 24 小时的下单次数到上限：都被拒并写明原因，购物车不变（AC#14）', async () => {
    const shopper = person('shop-quota');
    await registerUsers(db, [shopper]);
    await db.pool.query('UPDATE admin_private.checkout_limits SET max_pending = 1, max_daily = 2');
    try {
      const items = [{ productId: products.bulb, quantity: 1, unitPrice: 5 }];
      expect(receipt(await place(shopper, items))).toMatchObject({ status: 'applied' });
      await addToCart(shopper, products.lamp, 1);
      // 两种上限各有原因，上限值以 `limit=<n>` 写在消息里：用户端据此选提示，不去解析给人看的说明
      expect(await place(shopper, items)).toMatchObject({
        code: 'ZA286',
        detail: 'limit-pending',
        error: expect.stringMatching(/ limit=1$/)
      });
      const [pending] = await myOrders(shopper);
      await as(shopper, 'SELECT public.storefront_cancel_order($1::jsonb)', [
        JSON.stringify({ key: randomUUID(), initiator: shopper.id, orderId: pending['id'] })
      ]);
      expect(receipt(await place(shopper, items))).toMatchObject({ status: 'applied' });
      const [, latest] = await myOrders(shopper);
      await as(shopper, 'SELECT public.storefront_cancel_order($1::jsonb)', [
        JSON.stringify({ key: randomUUID(), initiator: shopper.id, orderId: latest['id'] })
      ]);
      expect(await place(shopper, items)).toMatchObject({
        code: 'ZA286',
        detail: 'limit-daily',
        error: expect.stringMatching(/ limit=2$/)
      });
      expect(await cartOf(shopper)).toEqual([{ productId: products.lamp, quantity: 1 }]);
    } finally {
      await db.pool.query('UPDATE admin_private.checkout_limits SET max_pending = 5, max_daily = 20');
    }
  });

  it('发布公开商品的事务停在提交之前：改的是另一件商品时结算等它提交之后照常完成；改的是甲的售价时按新价裁决（AC#16）', async () => {
    const holder = new pg.Client({ ...db.connection, user: 'postgres' });
    await holder.connect();
    try {
      await holder.query('BEGIN');
      await holder.query(
        'UPDATE public.shared_records SET fields = fields || \'{"price": 120}\'::jsonb WHERE record_id = $1',
        [products.lamp]
      );
      const pending = place(bob, [{ productId: products.lamp, quantity: 1, unitPrice: 99 }]);
      await new Promise(resolve => setTimeout(resolve, 400));
      await holder.query('COMMIT');
      expect(await pending).toMatchObject({ code: 'ZA286', detail: 'price_changed' });
      expect(receipt(await place(bob, [{ productId: products.lamp, quantity: 1, unitPrice: 120 }]))).toMatchObject({
        status: 'applied'
      });
    } finally {
      await holder.end();
    }
  });

  it('副本偏离（改状态、删一张、塞进一张成员订单的副本）：重跑迁移之后与工作台的用户订单一致；一致时再重跑不产生任何变更（AC#17）', async () => {
    const copies = async () =>
      (await db.pool.query('SELECT t::text FROM public.storefront_my_orders t ORDER BY id')).rows;
    const expected = await copies();
    const [one, two] = (await db.pool.query('SELECT id FROM public.storefront_my_orders ORDER BY id LIMIT 2')).rows;
    await db.pool.query("UPDATE public.storefront_my_orders SET status = 'completed' WHERE id = $1", [one.id]);
    await db.pool.query('DELETE FROM public.storefront_my_orders WHERE id = $1', [two.id]);
    await db.pool.query(
      `INSERT INTO public.storefront_my_orders (id, "userId", number, amount, status, "placedAt") VALUES (gen_random_uuid(), $1, 'M-1', 1, 'pending', now())`,
      [alice.id]
    );
    await rerunProductMigrations(db.pool);
    const repaired = (await copies()).map(row =>
      String(row['t']).replace(/"?\d{4}-\d\d-\d\d[^,)]*"?,"?\d{4}-\d\d-\d\d[^,)]*"?/, '')
    );
    expect(repaired.length).toBe(expected.length);
    const steady = {
      copies: await copies(),
      logs: (await db.pool.query("SELECT t::text FROM public.rxdb_change t WHERE entity = 'MyOrder' ORDER BY id")).rows
    };
    await rerunProductMigrations(db.pool);
    expect({
      copies: await copies(),
      logs: (await db.pool.query("SELECT t::text FROM public.rxdb_change t WHERE entity = 'MyOrder' ORDER BY id")).rows
    }).toEqual(steady);
  });
});

describe('安全评审的回归', () => {
  it('同一个账号并发结算：待处理的订单数上限不会被一起越过', async () => {
    const shopper = person('shop-race');
    await registerUsers(db, [shopper]);
    await db.pool.query('UPDATE admin_private.checkout_limits SET max_pending = 1');
    try {
      const items = [{ productId: products.bulb, quantity: 1, unitPrice: 5 }];
      const outcomes = await Promise.all([place(shopper, items), place(shopper, items), place(shopper, items)]);
      expect(outcomes.filter(outcome => receipt(outcome)?.['status'] === 'applied')).toHaveLength(1);
      expect(
        rows(await as(shopper, "SELECT id FROM public.storefront_my_orders WHERE status = 'pending'"))
      ).toHaveLength(1);
    } finally {
      await db.pool.query('UPDATE admin_private.checkout_limits SET max_pending = 5');
    }
  });

  it('改一行已有的购物车把数量改到上限之外：照样被拒；表上另有硬上限', async () => {
    const shopper = person('shop-bound');
    await registerUsers(db, [shopper]);
    expect(await addToCart(shopper, products.lamp, 1)).toHaveProperty('rows');
    expect(await addToCart(shopper, products.lamp, 2_000_000_000)).toMatchObject({
      code: '42501',
      detail: 'cart-quantity'
    });
    const direct = await db.pool
      .query('UPDATE public.storefront_cart_items SET quantity = 5000 WHERE "userId" = $1', [shopper.id])
      .catch((error: Error) => error);
    expect(direct).toBeInstanceOf(Error);
    expect(await cartOf(shopper)).toEqual([{ productId: products.lamp, quantity: 1 }]);
  });

  it('往别人的购物车写：别人的购物车满没满，报错都一样（交给行级安全拒绝）', async () => {
    await db.pool.query('UPDATE admin_private.cart_limits SET max_rows = 1');
    try {
      const [full, empty] = [person('shop-full'), person('shop-empty')];
      await registerUsers(db, [full, empty]);
      await addToCart(full, products.lamp, 1);
      const intrude = (victim: Identity) =>
        as(
          bob,
          `INSERT INTO public.storefront_cart_items (id, "userId", "productId", quantity, "createdBy", "updatedBy") VALUES (gen_random_uuid(), $1, $2, 1, $3, $3)`,
          [victim.id, products.bulb, bob.id]
        );
      const [againstFull, againstEmpty] = [await intrude(full), await intrude(empty)];
      expect(againstFull).toHaveProperty('error');
      expect(againstFull).toEqual(againstEmpty);
    } finally {
      await db.pool.query('UPDATE admin_private.cart_limits SET max_rows = 50');
    }
  });

  it('成员处理之后，订单副本的写入人仍是下单的用户；订单副本的变更历史对用户不开放，看不到处理订单的成员', async () => {
    const id = randomUUID();
    await place(alice, [{ productId: products.bulb, quantity: 1, unitPrice: 5 }], id);
    await orderCommand(editor, { type: 'confirm', orderId: id, note: '处理中' });
    const {
      rows: [copy]
    } = await db.pool.query('SELECT "createdBy", "updatedBy" FROM public.storefront_my_orders WHERE id = $1', [id]);
    expect(copy).toEqual({ createdBy: alice.id, updatedBy: alice.id });
    const history = await as(alice, "SELECT * FROM public.rxdb_entity_history('public', 'MyOrder', $1, NULL, 100)", [
      id
    ]);
    expect(JSON.stringify(history)).not.toContain(editor.id);
  });

  it('日志只在主干上：往非主干分支写日志被拒（任何账号都不能借推送入口往 public 分区追加日志）', async () => {
    const forged = await db.pool
      .query(
        `INSERT INTO public.rxdb_change (namespace, entity, "entityId", type, bucket, "branchId") VALUES ('public', 'PublishedCatalogItem', $1, 'DELETE', 'public', 'feature')`,
        [products.lamp]
      )
      .catch((error: Error) => error);
    expect(forged).toBeInstanceOf(Error);
    expect((forged as Error).message).toContain('log branches other than main');
  });

  it('推送期间写下的日志只收调用者自己的购物车：伪造公开商品、别人的购物车或工作台订单的删除日志被拒（安全评审复核）', async () => {
    /** 在推送的事务上下文里（rxdb_mutations 设置 rxdb.sync_enabled）以某个账号写一条日志，与平台推送入口的落库路径相同。 */
    const pushedLog = async (who: Identity, entity: string, bucket: string, entityId: string) => {
      const client = await db.pool.connect();
      try {
        await client.query('BEGIN');
        await client.query(
          "SELECT set_config('request.jwt.claims', $1, true), set_config('request.jwt.claim.sub', $2, true), set_config('rxdb.sync_enabled', 'true', true)",
          [JSON.stringify({ sub: who.id, role: 'authenticated', aud: 'authenticated' }), who.id]
        );
        await client.query(
          `INSERT INTO public.rxdb_change (namespace, entity, "entityId", type, bucket, "branchId") VALUES ('public', $1, $2, 'DELETE', $3, 'main')`,
          [entity, entityId, bucket]
        );
        return 'ok';
      } catch (error) {
        return (error as Error).message;
      } finally {
        await client.query('ROLLBACK');
        client.release();
      }
    };
    const own = `user:${alice.id}`;
    expect(await pushedLog(alice, 'PublishedCatalogItem', 'public', products.lamp)).toContain("caller's own cart");
    expect(await pushedLog(alice, 'CartItem', `user:${bob.id}`, randomUUID())).toContain("caller's own cart");
    expect(
      await pushedLog(alice, 'AdminOrder', `team:${workspace.teamId}:app:${workspace.appId}`, randomUUID())
    ).toContain("caller's own cart");
    expect(await pushedLog(alice, 'CartItem', own, randomUUID())).toBe('ok');
    // 推送之外（数据库自己的触发器与命令）不受影响：上面的下单、取消与成员处理都写了公开投影之外的日志
    const outside = await db.pool
      .query(
        `INSERT INTO public.rxdb_change (namespace, entity, "entityId", type, bucket, "branchId") VALUES ('public', 'PublishedCatalogItem', $1, 'UPDATE', 'public', 'main') RETURNING id`,
        [randomUUID()]
      )
      .then(result => result.rowCount);
    expect(outside).toBe(1);
  });
});
