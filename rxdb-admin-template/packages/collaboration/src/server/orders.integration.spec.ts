import { randomUUID } from 'node:crypto';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Command, Identity } from '../model.js';
import { rolePresets } from '../roles.js';
import { assetSchema } from '../schema.testing.js';
import { rerunProductMigrations } from './install.js';
import { CollaborationRepository } from './repository.js';
import { registerUsers, startTestDatabase, type TestDatabase } from './test-database.testing.js';

/**
 * ADMIN-US-284：订单服务端优先（迁移 202612130284）。订单与订单项只经 `public.admin_order_command()` 写入，按工作台分区，对登录角色只读。
 * 身份按 PostgREST 的做法注入（同 read-projections）。界面部分在三端全栈用例里。
 */
let db: TestDatabase;
let repository: CollaborationRepository;

const person = (name: string): Identity => ({ id: randomUUID(), email: `${name}@example.test`, verified: true });
const admin = person('orders-admin');
const editor = person('orders-editor');
const reader = person('orders-reader');
const unverified = person('orders-unverified');
const outsider = person('orders-outsider');
const own = { teamId: randomUUID(), appId: 'assets' };
const other = { teamId: randomUUID(), appId: 'assets' };
const scopeOf = (workspace: typeof own) => `team:${workspace.teamId}:app:${workspace.appId}`;

const op = (actor: Identity, data: Record<string, unknown>, workspace = own) =>
  repository.operation(actor, workspace.teamId, workspace.appId, { operationId: randomUUID(), ...data } as Command);

/** 以 PostgREST 的方式扮演登录用户或访客执行 SQL；错误变成 { error, detail }。 */
async function as(who: Identity | 'anon', sql: string, values: unknown[] = []) {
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
/** 经 PostgREST 调用订单命令：返回回执，或被拒时的错误。 */
async function command(who: Identity | 'anon', body: Record<string, unknown>) {
  const result = await as(who, 'SELECT public.admin_order_command($1::jsonb) AS receipt', [JSON.stringify(body)]);
  return 'error' in result ? result : (result.rows[0]['receipt'] as Record<string, unknown>);
}
const item = (name: string, unitPrice: number, quantity: number) => ({ id: randomUUID(), name, unitPrice, quantity });
const create = (who: Identity, items = [item('螺丝', 1.5, 10), item('螺母', 0.5, 20)], workspace = own) => {
  const id = randomUUID();
  return {
    id,
    items,
    body: {
      key: randomUUID(),
      initiator: who.id,
      type: 'create',
      ...workspace,
      order: { id, number: `NO-${id.slice(0, 6)}`, amount: 25 },
      items
    }
  };
};
const orderRow = async (id: string) =>
  (await db.pool.query('SELECT * FROM public.admin_orders WHERE id = $1', [id])).rows[0] as
    Record<string, unknown> | undefined;
const itemRows = async (orderId: string) =>
  (
    await db.pool.query(
      'SELECT id::text, name, "unitPrice"::text, quantity FROM public.admin_order_items WHERE "orderId" = $1 ORDER BY name',
      [orderId]
    )
  ).rows;
const logCount = async () =>
  Number(
    (
      await db.pool.query(
        "SELECT count(*) AS n FROM public.rxdb_change WHERE entity IN ('AdminOrder', 'AdminOrderItem')"
      )
    ).rows[0].n
  );

beforeAll(async () => {
  db = await startTestDatabase({ name: 'admin-orders', poolSize: 8 });
  await registerUsers(
    db,
    [admin, editor, reader, outsider].map(who => ({ ...who, verified: true }))
  );
  await registerUsers(db, [{ ...unverified, verified: false }]);
  repository = new CollaborationRepository(db.pool);
  for (const workspace of [own, other])
    await repository.initialize({
      ...workspace,
      name: workspace.teamId,
      bootstrapKey: randomUUID(),
      admin,
      schema: assetSchema
    });
  const join = async (who: Identity, role: keyof typeof rolePresets, workspace = own) => {
    const id = randomUUID();
    await op(
      admin,
      {
        type: 'invite',
        id,
        email: who.email,
        permissions: rolePresets[role],
        tokenHash: `t-${id}`,
        expiresAt: Date.now() + 3600000,
        expectedVersion: 0
      },
      workspace
    );
    await op(who, { type: 'accept_invite', id, tokenHash: `t-${id}` }, workspace);
  };
  await join(editor, 'editor');
  await join(editor, 'editor', other);
  await join(reader, 'viewer');
  await join(unverified, 'editor');
}, 180_000);
afterAll(async () => {
  await db?.stop();
});

describe('建单、改单与删除（AC#1、AC#2、AC#6）', () => {
  it('建单是一个操作：订单与订单项一起落库，落在这个工作台的分区里、记在调用者名下；改金额、删订单项之后修订号加一；删除连同订单项', async () => {
    const order = create(admin, [item('甲', 1, 1), item('乙', 2, 2), item('丙', 3, 3)]);
    const receipt = await command(admin, order.body);
    expect(receipt).toMatchObject({ status: 'applied', orderId: order.id, revision: 1 });
    expect(await orderRow(order.id)).toMatchObject({ rxdb_bucket: scopeOf(own), createdBy: admin.id, revision: 1 });
    expect(await itemRows(order.id)).toHaveLength(3);
    const updated = await command(editor, {
      key: randomUUID(),
      initiator: editor.id,
      type: 'update',
      ...own,
      orderId: order.id,
      baseRevision: 1,
      order: { amount: 99 },
      items: { delete: [order.items[0].id] }
    });
    expect(updated).toMatchObject({ status: 'applied', revision: 2 });
    expect(await orderRow(order.id)).toMatchObject({ amount: '99.00', updatedBy: editor.id, revision: 2 });
    expect((await itemRows(order.id)).map(row => row['name'])).toEqual(['丙', '乙']);
    expect(
      await command(admin, {
        key: randomUUID(),
        initiator: admin.id,
        type: 'delete',
        ...own,
        orderId: order.id,
        baseRevision: 2
      })
    ).toMatchObject({ status: 'applied' });
    expect(await orderRow(order.id)).toBeUndefined();
    expect(await itemRows(order.id)).toEqual([]);
  });
});

describe('只读成员、非成员、邮箱未验证的成员与访客（AC#3、AC#4）', () => {
  it('只读成员读得到订单；命令被拒（没有编辑权）；直接写订单表被拒', async () => {
    const order = create(admin);
    await command(admin, order.body);
    expect((await as(reader, 'SELECT id FROM public.admin_orders WHERE id = $1', [order.id])).rows).toHaveLength(1);
    const denied = await command(reader, create(reader).body);
    expect(denied).toMatchObject({ code: '42501', detail: 'forbidden' });
    for (const sql of [
      'INSERT INTO public.admin_orders (id, "teamId", "appId", number) VALUES (gen_random_uuid(), $1, $2, \'x\')',
      'UPDATE public.admin_orders SET amount = 0',
      'DELETE FROM public.admin_orders'
    ]) {
      const result = await as(reader, sql, sql.startsWith('INSERT') ? [own.teamId, own.appId] : []);
      expect('error' in result || result.count === 0, sql).toBe(true);
    }
  });

  it('非成员、邮箱未验证的成员与访客：读不到订单与订单项，命令被拒，工作台分区的日志与快照被拒', async () => {
    const order = create(admin);
    await command(admin, order.body);
    for (const who of [outsider, unverified, 'anon'] as const) {
      const orders = await as(who, 'SELECT id FROM public.admin_orders');
      expect('error' in orders || orders.rows.length === 0, String(who)).toBe(true);
      const items = await as(who, 'SELECT id FROM public.admin_order_items');
      expect('error' in items || items.rows.length === 0, String(who)).toBe(true);
      if (who !== 'anon') expect(await command(who, create(who).body)).toMatchObject({ code: '42501' });
      else expect(await command(who, create(admin).body)).toHaveProperty('error');
      const pull = await as(who, "SELECT * FROM public.rxdb_pull_bucket_changes(0, 100, 'public', 'AdminOrder', $1)", [
        scopeOf(own)
      ]);
      expect(pull.error ?? '', String(who)).toMatch(/not authorized|permission denied/);
    }
  });
});

describe('发起人与幂等（AC#5、AC#17、AC#19）', () => {
  it('发起人不是调用者的建单与删除都被拒，服务端不变、日志没有新行', async () => {
    const existing = create(editor);
    await command(editor, existing.body);
    const before = await logCount();
    const forged = create(editor);
    expect(await command(admin, forged.body)).toMatchObject({ code: '42501', detail: 'initiator' });
    expect(
      await command(admin, {
        key: randomUUID(),
        initiator: editor.id,
        type: 'delete',
        ...own,
        orderId: existing.id,
        baseRevision: 1
      })
    ).toMatchObject({ code: '42501', detail: 'initiator' });
    expect(await orderRow(forged.id)).toBeUndefined();
    expect(await orderRow(existing.id)).toBeDefined();
    expect(await logCount()).toBe(before);
  });

  it('同一个幂等键重发：返回原回执，不重复生效，日志没有重复的行；换了调用者重发同一个键被拒', async () => {
    const order = create(editor);
    const first = await command(editor, order.body);
    const logs = await logCount();
    expect(await command(editor, order.body)).toEqual(first);
    expect(await logCount()).toBe(logs);
    expect(await command(admin, { ...order.body, initiator: admin.id })).toMatchObject({
      code: '42501',
      detail: 'initiator'
    });
  });
});

describe('并发与按操作生效（AC#9、AC#18）', () => {
  it('两人基于同一个版本改金额：先到的生效，后到的被拒（已被他人修改），没有第三个值', async () => {
    const order = create(admin);
    await command(admin, order.body);
    const change = (who: Identity, amount: number) =>
      command(who, {
        key: randomUUID(),
        initiator: who.id,
        type: 'update',
        ...own,
        orderId: order.id,
        baseRevision: 1,
        order: { amount }
      });
    expect(await change(admin, 10)).toMatchObject({ status: 'applied' });
    expect(await change(editor, 20)).toMatchObject({ status: 'rejected', reason: 'stale' });
    expect(await orderRow(order.id)).toMatchObject({ amount: '10.00' });
  });

  it('改一张云端已删除的订单：被拒（云端已不存在）；同批的其他操作照常生效', async () => {
    const [a, b] = [create(admin), create(admin)];
    await command(admin, a.body);
    await command(admin, b.body);
    await command(admin, {
      key: randomUUID(),
      initiator: admin.id,
      type: 'delete',
      ...own,
      orderId: b.id,
      baseRevision: 1
    });
    expect(
      await command(editor, {
        key: randomUUID(),
        initiator: editor.id,
        type: 'update',
        ...own,
        orderId: a.id,
        baseRevision: 1,
        order: { amount: 3 }
      })
    ).toMatchObject({ status: 'applied' });
    expect(
      await command(editor, {
        key: randomUUID(),
        initiator: editor.id,
        type: 'update',
        ...own,
        orderId: b.id,
        baseRevision: 1,
        order: { amount: 4 }
      })
    ).toMatchObject({ status: 'rejected', reason: 'not_found' });
  });
});

describe('工作台归属（AC#21）与上限（AC#23）', () => {
  it('订单项挂到另一个工作台的订单上、把订单的工作台改成另一个：都被拒，两边不变', async () => {
    const mine = create(editor);
    const theirs = create(editor, undefined, other);
    await command(editor, mine.body);
    await command(editor, theirs.body);
    const before = { mine: await orderRow(mine.id), theirs: await orderRow(theirs.id), logs: await logCount() };
    expect(
      await command(editor, {
        key: randomUUID(),
        initiator: editor.id,
        type: 'update',
        ...own,
        orderId: theirs.id,
        baseRevision: 1,
        items: { upsert: [item('越界', 1, 1)] }
      })
    ).toMatchObject({ status: 'rejected', reason: 'not_found' });
    expect(
      await command(editor, {
        key: randomUUID(),
        initiator: editor.id,
        type: 'update',
        ...own,
        orderId: mine.id,
        baseRevision: 1,
        items: { upsert: [{ ...item('越界', 1, 1), orderId: theirs.id }] }
      })
    ).toMatchObject({ status: 'rejected', reason: 'invalid' });
    expect(
      await command(editor, {
        key: randomUUID(),
        initiator: editor.id,
        type: 'update',
        ...own,
        orderId: mine.id,
        baseRevision: 1,
        order: { teamId: other.teamId }
      })
    ).toMatchObject({ status: 'rejected', reason: 'invalid' });
    expect({ mine: await orderRow(mine.id), theirs: await orderRow(theirs.id), logs: await logCount() }).toEqual(
      before
    );
    const direct = await db.pool
      .query('UPDATE public.admin_orders SET "teamId" = $1 WHERE id = $2', [other.teamId, mine.id])
      .catch((error: Error) => error);
    expect(direct).toBeInstanceOf(Error);
  });

  it('一条订单项超过单行数量的上限：整个建单被拒并写明是哪一条，没有任何一条落库；改正后订单与三条订单项一起落库', async () => {
    await db.pool.query('UPDATE admin_private.order_limits SET max_quantity = 5');
    try {
      const items = [item('一', 1, 1), item('二', 1, 9), item('三', 1, 2)];
      const order = create(editor, items);
      const rejected = await command(editor, order.body);
      expect(rejected).toMatchObject({ status: 'rejected', reason: 'invalid' });
      expect(String((rejected as Record<string, unknown>)['message'])).toContain('第 2 条订单项（二）');
      expect(await orderRow(order.id)).toBeUndefined();
      expect(await itemRows(order.id)).toEqual([]);
      const fixed = create(editor, [items[0], { ...items[1], quantity: 4 }, items[2]]);
      expect(await command(editor, fixed.body)).toMatchObject({ status: 'applied' });
      expect(await itemRows(fixed.id)).toHaveLength(3);
    } finally {
      await db.pool.query('UPDATE admin_private.order_limits SET max_quantity = 999');
    }
  });
});

describe('存在性探针（AC#15）与迁移重跑（AC#22）', () => {
  it('登录的非成员用存在性探针至多得知标识是否存在，读不到任何字段', async () => {
    const order = create(admin);
    await command(admin, order.body);
    const probe = await as(
      outsider,
      "SELECT public.rxdb_existing_ids('admin_orders', 'public', ARRAY[$1]::text[]) AS ids",
      [order.id]
    );
    expect(JSON.stringify(probe)).not.toContain(order.body.order.number);
    expect((await as(outsider, 'SELECT * FROM public.admin_orders WHERE id = $1', [order.id])).rows ?? []).toEqual([]);
  });

  it('有历史数据的库连续两次执行产品迁移：订单、同步登记表与已有日志的内容与时间戳都不变，没有新日志', async () => {
    const snapshot = async () => ({
      orders: (await db.pool.query('SELECT t::text FROM public.admin_orders t ORDER BY id')).rows,
      items: (await db.pool.query('SELECT t::text FROM public.admin_order_items t ORDER BY id')).rows,
      registration: (
        await db.pool.query(
          "SELECT t::text FROM public.rxdb_sync_entity t WHERE entity IN ('AdminOrder', 'AdminOrderItem') ORDER BY 1"
        )
      ).rows,
      logs: (
        await db.pool.query(
          "SELECT t::text FROM public.rxdb_change t WHERE entity IN ('AdminOrder', 'AdminOrderItem') ORDER BY id"
        )
      ).rows
    });
    const before = await snapshot();
    await rerunProductMigrations(db.pool);
    await rerunProductMigrations(db.pool);
    expect(await snapshot()).toEqual(before);
  });
});

describe('与公开商品的合并排同一把锁（AC#14）', () => {
  /** 发出一个建单命令，返回它完成的时刻。 */
  const timed = (who: Identity) => {
    const order = create(who);
    return command(who, order.body).then(receipt => ({ receipt, at: Date.now() }));
  };
  it('另一个事务写了公开投影（写日志、拿着平台的日志锁）还没提交：建单命令等它提交之后完成，不报错、不丢失；只改不写日志的表时不等待', async () => {
    const holder = new pg.Client({ ...db.connection, user: 'postgres' });
    await holder.connect();
    try {
      // 与发布公开商品的合并相同：写公开投影 → 同步触发器写 public 分区的日志 → 拿到平台的日志锁，直到提交
      await holder.query('BEGIN');
      await holder.query(
        "INSERT INTO public.published_catalog_items (id, name, category, price) VALUES (gen_random_uuid(), '排队', '杂货', 1)"
      );
      const waiting = timed(editor);
      await new Promise(resolve => setTimeout(resolve, 500));
      const committedAt = Date.now();
      await holder.query('COMMIT');
      const { receipt, at } = await waiting;
      expect(receipt).toMatchObject({ status: 'applied' });
      expect(at).toBeGreaterThanOrEqual(committedAt);
      // 只改内部数据、不写日志的事务（与只改内部商品或只改成本价的合并相同）：不拿日志锁，建单命令不等待
      await holder.query('BEGIN');
      await holder.query('UPDATE admin_private.order_limits SET max_items = max_items WHERE singleton');
      const started = Date.now();
      const quick = await timed(editor);
      expect(quick.receipt).toMatchObject({ status: 'applied' });
      expect(quick.at - started).toBeLessThan(2000);
      await holder.query('COMMIT');
    } finally {
      await holder.end();
    }
  });
});

/** 夹具：一张用户下的订单（下单命令在 ADMIN-US-286，这里以迁移所有者直接写入），带两条订单项。 */
async function customerOrder(status: 'pending' | 'confirmed' | 'completed' | 'cancelled') {
  const id = randomUUID();
  const customer = randomUUID();
  await db.pool.query(
    `INSERT INTO public.admin_orders (id, "teamId", "appId", number, amount, status, source, "customerId", "customerEmail")
     VALUES ($1, $2, $3, $4, 12, $5, 'customer', $6, 'c***@example.test')`,
    [id, own.teamId, own.appId, `U-${id.slice(0, 6)}`, status, customer]
  );
  await db.pool.query(
    `INSERT INTO public.admin_order_items (id, "teamId", "appId", "orderId", name, "unitPrice", quantity)
     VALUES (gen_random_uuid(), $1, $2, $3, '台灯', 5, 2), (gen_random_uuid(), $1, $2, $3, '灯泡', 1, 2)`,
    [own.teamId, own.appId, id]
  );
  return { id, customer };
}
const process = (who: Identity, type: string, orderId: string, extra: Record<string, unknown> = {}) =>
  command(who, { key: randomUUID(), initiator: who.id, type, ...own, orderId, ...extra });

describe('订单管理：状态与处理备注（ADMIN-US-287 AC#2、AC#3、AC#6）', () => {
  it('待处理 → 已确认（带处理备注）→ 已完成；待处理与已确认可以取消；已完成与已取消不能再有任何状态动作', async () => {
    const order = await customerOrder('pending');
    expect(await process(editor, 'confirm', order.id, { note: '已备货' })).toMatchObject({ status: 'applied' });
    expect(await orderRow(order.id)).toMatchObject({ status: 'confirmed', note: '已备货' });
    expect(await process(editor, 'complete', order.id)).toMatchObject({ status: 'applied' });
    expect(await orderRow(order.id)).toMatchObject({ status: 'completed' });
    for (const type of ['confirm', 'complete', 'cancel', 'note'])
      expect(await process(editor, type, order.id, { note: 'x' }), type).toMatchObject({
        status: 'rejected',
        reason: 'state'
      });
    for (const status of ['pending', 'confirmed'] as const) {
      const cancellable = await customerOrder(status);
      expect(await process(editor, 'cancel', cancellable.id, { note: '缺货' })).toMatchObject({ status: 'applied' });
      expect(await orderRow(cancellable.id)).toMatchObject({ status: 'cancelled', note: '缺货' });
      expect(await process(editor, 'note', cancellable.id, { note: '再改' })).toMatchObject({
        status: 'rejected',
        reason: 'state'
      });
    }
  });

  it('只读成员改用户订单的状态被拒（没有编辑权）；两名成员同时处理同一张订单，先到的生效，后到的按状态规则被拒', async () => {
    const order = await customerOrder('pending');
    expect(await process(reader, 'confirm', order.id)).toMatchObject({ code: '42501', detail: 'forbidden' });
    expect(await process(admin, 'cancel', order.id)).toMatchObject({ status: 'applied' });
    expect(await process(editor, 'confirm', order.id)).toMatchObject({ status: 'rejected', reason: 'state' });
    expect(await orderRow(order.id)).toMatchObject({ status: 'cancelled' });
  });
});

describe('用户订单的规则（ADMIN-US-287 AC#5、AC#14、AC#15）', () => {
  it('编辑者删除、改明细与金额、改订单号、把状态改回待处理：都被拒并写明原因；成员建的订单同样的修改照常生效', async () => {
    const order = await customerOrder('confirmed');
    const items = await itemRows(order.id);
    const before = { row: await orderRow(order.id), items, logs: await logCount() };
    const base = { baseRevision: 1 };
    expect(await process(editor, 'delete', order.id, base)).toMatchObject({ status: 'rejected', reason: 'state' });
    expect(await process(editor, 'update', order.id, { ...base, order: { amount: 1 } })).toMatchObject({
      status: 'rejected',
      reason: 'invalid'
    });
    expect(await process(editor, 'update', order.id, { ...base, order: { number: 'X' } })).toMatchObject({
      status: 'rejected',
      reason: 'invalid'
    });
    expect(await process(editor, 'update', order.id, { ...base, items: { delete: [items[0]['id']] } })).toMatchObject({
      status: 'rejected',
      reason: 'invalid'
    });
    expect(
      await process(editor, 'update', order.id, { ...base, items: { upsert: [item('加一条', 1, 1)] } })
    ).toMatchObject({ status: 'rejected', reason: 'invalid' });
    expect(await process(editor, 'update', order.id, { ...base, order: { status: 'pending' } })).toMatchObject({
      status: 'rejected',
      reason: 'invalid'
    });
    for (const key of ['source', 'customerId', 'customerEmail', 'placedAt'])
      expect(
        await process(editor, 'update', order.id, {
          ...base,
          order: { [key]: key === 'source' ? 'member' : randomUUID() }
        }),
        key
      ).toMatchObject({
        status: 'rejected',
        reason: 'invalid'
      });
    expect({ row: await orderRow(order.id), items: await itemRows(order.id), logs: await logCount() }).toEqual(before);
    const member = create(editor);
    await command(editor, member.body);
    expect(
      await process(editor, 'update', member.id, {
        baseRevision: 1,
        order: { amount: 7 },
        items: { delete: [member.items[0].id] }
      })
    ).toMatchObject({ status: 'applied' });
    expect(await process(editor, 'delete', member.id, { baseRevision: 2 })).toMatchObject({ status: 'applied' });
  });

  it('冒充用户建单（声称来源为用户、下单人是 U）被拒；经 REST 直接写订单表被拒；U 的订单不变', async () => {
    const order = await customerOrder('pending');
    const forged = create(editor);
    const withSource = {
      ...forged.body,
      order: { ...forged.body.order, source: 'customer', customerId: order.customer }
    };
    expect(await command(editor, withSource)).toMatchObject({ status: 'rejected', reason: 'invalid' });
    expect(await orderRow(forged.id)).toBeUndefined();
    const direct = await as(
      editor,
      `INSERT INTO public.admin_orders (id, "teamId", "appId", number, source, "customerId") VALUES (gen_random_uuid(), $1, $2, 'F', 'customer', $3)`,
      [own.teamId, own.appId, order.customer]
    );
    expect(direct).toHaveProperty('error');
    expect(await orderRow(order.id)).toMatchObject({
      status: 'pending',
      source: 'customer',
      customerId: order.customer
    });
  });

  it('管理员删除已取消的用户订单：连同订单项消失；删除已完成的被拒；编辑者删除已取消的被拒（要 manage）', async () => {
    const [first, second] = [await customerOrder('cancelled'), await customerOrder('cancelled')];
    const completed = await customerOrder('completed');
    expect(await process(admin, 'delete', first.id, { baseRevision: 1 })).toMatchObject({ status: 'applied' });
    expect(await orderRow(first.id)).toBeUndefined();
    expect(await itemRows(first.id)).toEqual([]);
    expect(await process(admin, 'delete', completed.id, { baseRevision: 1 })).toMatchObject({
      status: 'rejected',
      reason: 'state'
    });
    expect(await process(editor, 'delete', second.id, { baseRevision: 1 })).toMatchObject({
      status: 'rejected',
      reason: 'forbidden'
    });
    expect(await orderRow(second.id)).toBeDefined();
  });
});
