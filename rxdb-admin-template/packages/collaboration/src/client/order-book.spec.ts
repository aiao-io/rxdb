import { describe, expect, it, vi } from 'vitest';
import { OrderBook, overlayOrders, transitionTarget, type OrderBookDependencies } from './order-book.js';
import { FakeOrderServer, MemoryOrderStore, testUuid } from './order.testing.js';

/**
 * 订单簿（ADMIN-US-284、ADMIN-US-287，契约 C14「订单：服务端优先」）：本机记下操作、叠在副本上显示、撤销与重做、逐个推送按回执落地
 * （已生效、被拒、结果待确认）、换号即停、拉取由副本取代已生效的操作。服务端是按迁移规则裁决的内存替身。
 */

const workspace = { teamId: 'team', appId: 'app' };

function setup(
  options: {
    user?: string;
    server?: FakeOrderServer;
    online?: () => boolean;
    store?: MemoryOrderStore;
  } & Partial<OrderBookDependencies> = {}
) {
  const server = options.server ?? new FakeOrderServer(workspace);
  const user = options.user ?? 'editor';
  if (!server.permissions.has(user)) server.permissions.set(user, ['read', 'edit']);
  const store = options.store ?? new MemoryOrderStore(server);
  const unpushed: number[] = [];
  const book = new OrderBook({
    store,
    send: server.send,
    userId: user,
    workspace,
    online: options.online ?? (() => true),
    onUnpushed: count => unpushed.push(count),
    uuid: testUuid,
    now: () => Date.parse('2026-12-13T08:00:00Z')
  });
  return { server, store, book, unpushed };
}

const draft = (number: string, amount = 30) => ({
  number,
  amount,
  items: [
    { name: '甲', unitPrice: 10, quantity: 1 },
    { name: '乙', unitPrice: 10, quantity: 2 }
  ]
});

describe('记下与显示（AC#1、AC#13）', () => {
  it('新增一张带两条订单项的订单：推送之前标为未推送、只在此设备；推送之后由建单命令写入、记在发起人名下；拉取之后与云端一致', async () => {
    const { server, book, unpushed } = setup({ user: 'admin', server: new FakeOrderServer() });
    server.caller = 'admin';
    await book.reload();
    const id = await book.create(draft('A-1'));
    expect(book.state.orders).toMatchObject([
      { id, number: 'A-1', marker: 'unpushed', local: true, status: 'pending' }
    ]);
    expect(book.state.orders[0].items.map(item => item.name)).toEqual(['甲', '乙']);
    expect(book.state.unpushed).toBe(1);
    expect(unpushed.at(-1)).toBe(1);
    expect(server.orders.size).toBe(0);

    const summary = await book.push();
    expect(summary).toEqual({ applied: 1, rejected: 0, unconfirmed: 0, stopped: null });
    expect(server.commands[0]).toEqual({
      key: expect.any(String),
      initiator: 'admin',
      teamId: 'team',
      appId: 'app',
      type: 'create',
      order: { id, number: 'A-1', amount: 30 },
      items: [
        { id: expect.any(String), name: '甲', unitPrice: 10, quantity: 1 },
        { id: expect.any(String), name: '乙', unitPrice: 10, quantity: 2 }
      ]
    });
    expect(server.orders.get(id)).toMatchObject({ createdBy: 'admin', revision: 1 });
    expect(server.orders.get(id)!.items).toHaveLength(2);
    // 推送之后标记从「未推送」变成「已生效，待拉取」，不再计入未推送
    expect(book.state.orders[0]).toMatchObject({ marker: 'applied', local: false });
    expect(book.state.unpushed).toBe(0);
    expect(unpushed.at(-1)).toBe(0);

    await book.pull();
    expect(book.state.orders).toMatchObject([{ id, marker: 'none', local: false, revision: 1 }]);
  });

  it('改单记下的是变化的部分：改金额、删一条订单项，带着页面上的修订号；什么都没改时不记操作', async () => {
    const server = new FakeOrderServer();
    const id = testUuid();
    const order = server.seed({
      id,
      number: 'A-1',
      amount: 30,
      revision: 3,
      items: [
        { id: 'i1', orderId: id, name: '甲', unitPrice: 10, quantity: 1 },
        { id: 'i2', orderId: id, name: '乙', unitPrice: 10, quantity: 2 }
      ]
    });
    const { book, store } = setup({ server });
    await store.pull();
    await book.reload();
    await book.update(order.id, {
      number: 'A-1',
      amount: 30,
      items: [
        { id: 'i1', name: '甲', unitPrice: 10, quantity: 1 },
        { id: 'i2', name: '乙', unitPrice: 10, quantity: 2 }
      ]
    });
    expect(store.operations).toHaveLength(0);
    await book.update(order.id, {
      number: 'A-1',
      amount: 99,
      items: [{ id: 'i1', name: '甲', unitPrice: 10, quantity: 1 }]
    });
    expect(store.operations[0].change).toEqual({
      type: 'update',
      baseRevision: 3,
      order: { amount: 99 },
      items: { delete: ['i2'] }
    });
    expect(book.state.orders[0]).toMatchObject({ amount: 99, revision: 4, marker: 'unpushed' });
    expect(book.state.orders[0].items.map(item => item.id)).toEqual(['i1']);
    await book.push();
    expect(server.orders.get(order.id)).toMatchObject({ amount: 99, revision: 4 });
    expect(server.orders.get(order.id)!.items.map(item => item.id)).toEqual(['i1']);
  });

  it('没有编辑权时本机记下操作当场被拒（AC#3）', async () => {
    const store = new MemoryOrderStore(new FakeOrderServer());
    store.granted = new Set(['read']);
    const { book } = setup({ store });
    await book.reload();
    await expect(book.create(draft('A-1'))).rejects.toMatchObject({ code: 'forbidden' });
    expect(store.operations).toHaveLength(0);
    expect(book.state).toMatchObject({ canEdit: false, unpushed: 0 });
    await expect(book.push()).rejects.toMatchObject({ code: 'forbidden' });
  });
});

describe('撤销与重做（AC#7）', () => {
  it('未推送的操作可以逐步撤销与重做，条数随之变化；记下新操作丢弃重做；推送之后不能再撤销', async () => {
    const server = new FakeOrderServer();
    const existing = server.seed({ id: testUuid(), number: 'B-1', amount: 5 });
    const { book, store } = setup({ server });
    await store.pull();
    await book.reload();
    const created = await book.create(draft('B-2'));
    await book.update(existing.id, { number: 'B-1', amount: 8, items: [] });
    await book.remove(existing.id);
    expect(book.state.unpushed).toBe(3);
    expect(book.state.orders.map(order => order.id)).toEqual([created]);

    await book.undo();
    expect(book.state.unpushed).toBe(2);
    expect(book.state.orders.find(order => order.id === existing.id)).toMatchObject({ amount: 8 });
    await book.undo();
    expect(book.state.orders.find(order => order.id === existing.id)).toMatchObject({ amount: 5, marker: 'none' });
    expect(book.state).toMatchObject({ unpushed: 1, canUndo: true, canRedo: true });
    await book.redo();
    expect(book.state.unpushed).toBe(2);
    expect(book.state.orders.find(order => order.id === existing.id)).toMatchObject({ amount: 8 });

    // 撤销之后记下新操作：重做栈丢弃
    await book.undo();
    await book.transition(existing.id, 'confirm');
    expect(book.state.canRedo).toBe(false);
    expect(store.operations.filter(operation => operation.state === 'undone')).toHaveLength(0);

    await book.push();
    expect(book.state).toMatchObject({ unpushed: 0, canUndo: false });
    await book.undo();
    expect(store.operations.every(operation => operation.state === 'applied')).toBe(true);
  });
});

describe('推送的结果按操作汇总（AC#9、AC#18、AC#19、AC#20）', () => {
  it('同一个版本上两人各改金额：先推送的生效，后推送的写明已被他人修改、撤掉、进被拒清单；拉取后看到对方的金额，可以重新编辑', async () => {
    const server = new FakeOrderServer();
    const order = server.seed({ id: testUuid(), number: 'C-1', amount: 10 });
    server.permissions.set('admin', ['read', 'edit', 'manage']);
    const admin = setup({ user: 'admin', server });
    const editor = setup({ user: 'editor', server });
    for (const side of [admin, editor]) {
      await side.store.pull();
      await side.book.reload();
    }
    await admin.book.update(order.id, { number: 'C-1', amount: 20, items: [] });
    await editor.book.update(order.id, { number: 'C-1', amount: 30, items: [] });
    server.caller = 'admin';
    await admin.book.push();
    server.caller = 'editor';
    const summary = await editor.book.push();
    expect(summary).toEqual({ applied: 0, rejected: 1, unconfirmed: 0, stopped: null });
    expect(editor.book.state.rejected).toMatchObject([
      { orderId: order.id, number: 'C-1', type: 'update', reason: 'stale', message: '这张订单已被他人修改' }
    ]);
    // 本机撤掉这个操作：页面回到副本的样子（还没拉取）
    expect(editor.book.state.orders[0]).toMatchObject({ amount: 10, marker: 'none' });
    expect(server.orders.get(order.id)!.amount).toBe(20);
    await editor.book.pull();
    expect(editor.book.state.orders[0]).toMatchObject({ amount: 20, revision: 2 });
    // 被拒清单留着，核对之后移出
    expect(editor.book.state.rejected).toHaveLength(1);
    await editor.book.update(order.id, { number: 'C-1', amount: 30, items: [] });
    await editor.book.push();
    expect(server.orders.get(order.id)!.amount).toBe(30);
    await editor.book.dismiss();
    expect(editor.book.state.rejected).toEqual([]);
  });

  it('三个操作按操作生效：改甲、改乙被接受，改丙被拒（云端已不存在）；第二次推送不重发被拒的操作', async () => {
    const server = new FakeOrderServer();
    const [a, b, c] = ['甲', '乙', '丙'].map((name, index) =>
      server.seed({ id: testUuid(), number: name, amount: index })
    );
    const { book, store } = setup({ server });
    await store.pull();
    await book.reload();
    await book.update(a.id, { number: '甲', amount: 100, items: [] });
    await book.update(b.id, { number: '乙', amount: 200, items: [] });
    await book.update(c.id, { number: '丙', amount: 300, items: [] });
    server.orders.delete(c.id);
    const summary = await book.push();
    expect(summary).toEqual({ applied: 2, rejected: 1, unconfirmed: 0, stopped: null });
    expect(book.state.rejected).toMatchObject([{ orderId: c.id, reason: 'not_found' }]);
    const sent = server.commands.length;
    expect(await book.push()).toEqual({ applied: 0, rejected: 0, unconfirmed: 0, stopped: null });
    expect(server.commands).toHaveLength(sent);
  });

  it('同一张订单上前一个操作被拒，后面的随之被拒、不再发出', async () => {
    const server = new FakeOrderServer();
    const order = server.seed({ id: testUuid(), number: 'D-1', amount: 1 });
    const { book, store } = setup({ server });
    await store.pull();
    await book.reload();
    await book.update(order.id, { number: 'D-1', amount: 2, items: [] });
    await book.update(order.id, { number: 'D-1', amount: 3, items: [] });
    server.orders.set(order.id, { ...server.orders.get(order.id)!, revision: 9 });
    const summary = await book.push();
    expect(summary).toMatchObject({ applied: 0, rejected: 2 });
    expect(book.state.rejected.map(item => item.reason)).toEqual(['stale', 'dependency']);
    expect(server.commands).toHaveLength(1);
  });

  it('响应没回来时标为结果待确认、推送停下；再次推送以同一个幂等键核对，服务端只生效一次', async () => {
    const server = new FakeOrderServer();
    const { book } = setup({ server });
    await book.reload();
    const first = await book.create(draft('E-1'));
    await book.create(draft('E-2'));
    server.dropResponses = 1;
    const summary = await book.push();
    expect(summary).toEqual({ applied: 0, rejected: 0, unconfirmed: 1, stopped: 'network' });
    expect(book.state).toMatchObject({ unconfirmed: 1, unpushed: 1 });
    expect(book.state.orders.find(order => order.id === first)).toMatchObject({ marker: 'unconfirmed' });
    expect(book.state.failure).toContain('结果待确认');
    // 服务端其实已经生效：另一名成员已经拉得到
    expect(server.orders.has(first)).toBe(true);

    const again = await book.push();
    expect(again).toEqual({ applied: 2, rejected: 0, unconfirmed: 0, stopped: null });
    expect(server.commands[0]['key']).toBe(server.commands[1]['key']);
    expect([...server.orders.values()].filter(order => order.number === 'E-1')).toHaveLength(1);
    expect(book.state.orders.every(order => order.marker === 'applied')).toBe(true);
  });

  it('拉取之前先核对结果待确认的操作；核对时仍然离线就不拉取', async () => {
    const server = new FakeOrderServer();
    const { book } = setup({ server });
    await book.reload();
    await book.create(draft('F-1'));
    server.dropResponses = 1;
    await book.push();
    server.offline = true;
    await expect(book.pull()).rejects.toMatchObject({ code: 'uncertain' });
    expect(book.state.unconfirmed).toBe(1);
    server.offline = false;
    await book.pull();
    expect(book.state).toMatchObject({ unconfirmed: 0, unpushed: 0 });
    expect(book.state.orders).toMatchObject([{ number: 'F-1', marker: 'none' }]);
  });

  it('服务端判没有编辑权：每个操作各自被拒（没有编辑权）、进被拒清单，本机撤掉；随后重读授权，写入口停用（AC#20）', async () => {
    const server = new FakeOrderServer();
    const order = server.seed({ id: testUuid(), number: 'G-1' });
    const store = new MemoryOrderStore(server, () => ['read']);
    const { book } = setup({ server, store });
    await store.pull();
    await book.reload();
    await book.create(draft('G-2'));
    await book.update(order.id, { number: 'G-1', amount: 9, items: [] });
    await book.transition(order.id, 'confirm', '好');
    server.permissions.set('editor', ['read']);
    const summary = await book.push();
    expect(summary).toEqual({ applied: 0, rejected: 3, unconfirmed: 0, stopped: null });
    expect(book.state.rejected.map(item => item.reason)).toEqual(['forbidden', 'forbidden', 'forbidden']);
    expect(server.commands).toHaveLength(3);
    expect(store.refreshedGrants).toBe(1);
    expect(book.state).toMatchObject({ canEdit: false, unpushed: 0 });
    expect(book.state.orders.map(item => item.number)).toEqual(['G-1']);
  });

  it('发起人不是调用者（换了账号）：推送立即停下，操作原样留在本机、仍标为未推送（AC#5、AC#17）', async () => {
    const server = new FakeOrderServer();
    const { book, store } = setup({ server });
    await book.reload();
    await book.create(draft('H-1'));
    await book.create(draft('H-2'));
    server.caller = 'admin';
    server.permissions.set('admin', ['read', 'edit']);
    const summary = await book.push();
    expect(summary).toEqual({ applied: 0, rejected: 0, unconfirmed: 0, stopped: 'identity' });
    expect(book.state.failure).toContain('账号已切换');
    expect(store.operations.map(operation => operation.state)).toEqual(['pending', 'pending']);
    expect(server.orders.size).toBe(0);
    expect(server.commands).toHaveLength(1);
    // 原账号回来之后可以继续推送
    server.caller = 'editor';
    expect(await book.push()).toMatchObject({ applied: 2 });
  });

  it('离线时照常记下，推送与拉取停用并写明需要联网；联网后不自动推送', async () => {
    let online = false;
    const server = new FakeOrderServer();
    const send = vi.spyOn(server, 'send');
    const { book } = setup({ server, online: () => online });
    await book.reload();
    await book.create(draft('I-1'));
    expect(book.state).toMatchObject({ online: false, unpushed: 1 });
    await expect(book.push()).rejects.toMatchObject({ code: 'offline' });
    await expect(book.pull()).rejects.toMatchObject({ code: 'offline' });
    online = true;
    await book.reload();
    expect(book.state).toMatchObject({ online: true, unpushed: 1 });
    expect(send).not.toHaveBeenCalled();
    expect(await book.push()).toMatchObject({ applied: 1 });
  });

  it('推送与拉取互斥', async () => {
    const server = new FakeOrderServer();
    const { book } = setup({ server });
    await book.reload();
    await book.create(draft('J-1'));
    const pushing = book.push();
    await expect(book.pull()).rejects.toMatchObject({ code: 'running' });
    await pushing;
  });
});

describe('订单管理（ADMIN-US-287）', () => {
  it('状态动作与处理备注：确认并写备注、再完成；已完成的订单状态动作被拒；用户订单的明细修改与未取消的删除被服务端拒绝', async () => {
    const server = new FakeOrderServer();
    const customer = server.seed({
      id: testUuid(),
      number: 'U-1',
      source: 'customer',
      customerEmail: 'u***@example.com'
    });
    const { book, store } = setup({ server });
    await store.pull();
    await book.reload();
    await book.transition(customer.id, 'confirm', '已备货');
    expect(book.state.orders[0]).toMatchObject({ status: 'confirmed', note: '已备货', marker: 'unpushed' });
    await book.push();
    expect(server.orders.get(customer.id)).toMatchObject({ status: 'confirmed', note: '已备货', updatedBy: 'editor' });
    await book.transition(customer.id, 'complete');
    await book.push();
    expect(server.orders.get(customer.id)).toMatchObject({ status: 'completed', note: '已备货' });

    await book.pull();
    await book.transition(customer.id, 'cancel');
    await book.update(customer.id, { number: 'U-1', amount: 1, items: [] });
    await book.remove(customer.id);
    const summary = await book.push();
    expect(summary).toMatchObject({ applied: 0, rejected: 3 });
    expect(book.state.rejected.map(item => item.reason)).toEqual(['state', 'dependency', 'dependency']);
    expect(server.orders.get(customer.id)!.status).toBe('completed');
  });

  it('已取消的用户订单：没有成员管理权的删除被拒，有的删除生效', async () => {
    const server = new FakeOrderServer();
    const cancelled = server.seed({ id: testUuid(), number: 'U-2', source: 'customer', status: 'cancelled' });
    server.permissions.set('admin', ['read', 'edit', 'manage']);
    const editor = setup({ server });
    await editor.store.pull();
    await editor.book.reload();
    await editor.book.remove(cancelled.id);
    expect(await editor.book.push()).toMatchObject({ rejected: 1 });
    expect(editor.book.state.rejected).toMatchObject([
      { reason: 'forbidden', message: '删除用户下的订单要有成员管理权限' }
    ]);
    expect(editor.book.state.orders.map(order => order.id)).toEqual([cancelled.id]);
    const admin = setup({ user: 'admin', server });
    server.caller = 'admin';
    await admin.store.pull();
    await admin.book.reload();
    await admin.book.remove(cancelled.id);
    expect(await admin.book.push()).toMatchObject({ applied: 1 });
    expect(server.orders.has(cancelled.id)).toBe(false);
  });

  it('状态机：确认只对待处理、完成只对已确认、取消与备注只对待处理与已确认', () => {
    expect(transitionTarget('pending', 'confirm')).toBe('confirmed');
    expect(transitionTarget('confirmed', 'confirm')).toBeNull();
    expect(transitionTarget('confirmed', 'complete')).toBe('completed');
    expect(transitionTarget('pending', 'complete')).toBeNull();
    expect(transitionTarget('confirmed', 'cancel')).toBe('cancelled');
    expect(transitionTarget('completed', 'cancel')).toBeNull();
    expect(transitionTarget('pending', 'note')).toBe('pending');
    expect(transitionTarget('cancelled', 'note')).toBeNull();
  });

  it('叠加：按记下的顺序；删除让订单消失；建单之后的改单叠在本机建的订单上；被拒与撤销的不叠', () => {
    const op = (seq: number, change: object, state = 'pending', orderId = 'o1') => ({
      id: `op${seq}`,
      key: `k${seq}`,
      initiator: 'u',
      seq,
      orderId,
      change: change as never,
      state: state as never,
      reason: null,
      message: null,
      revision: null,
      recordedAt: seq
    });
    const views = overlayOrders({
      orders: [],
      items: [],
      operations: [
        op(2, { type: 'update', baseRevision: 1, order: { amount: 7 } }),
        op(1, { type: 'create', order: { number: 'N', amount: 1 }, items: [] }),
        op(3, { type: 'update', baseRevision: 2, order: { amount: 99 } }, 'rejected'),
        op(4, { type: 'update', baseRevision: 2, order: { amount: 50 } }, 'undone'),
        op(5, { type: 'create', order: { number: 'X', amount: 1 }, items: [] }, 'pending', 'o2'),
        op(6, { type: 'delete', baseRevision: 1 }, 'pending', 'o2')
      ]
    });
    expect(views).toMatchObject([{ id: 'o1', amount: 7, revision: 2, marker: 'unpushed', local: true }]);
  });
});
