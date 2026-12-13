import { describe, expect, it } from 'vitest';
import { logoutLoss } from './logout-guard';
import type { OperationRecord } from './operation-queue';

const op = (kind: OperationRecord['kind'], state: OperationRecord['state']): OperationRecord => ({
  id: `${kind}-${state}`,
  kind,
  state,
  orderId: 'o',
  key: 'k',
  initiator: 'u',
  queuedAt: 1,
  lines: [],
  reason: null,
  reasonText: null,
  productId: null,
  limit: null,
  number: null
});

describe('退出之前的确认（ADMIN-US-285 AC#9、ADMIN-US-286 AC#23）', () => {
  it('什么都没有丢的：不用确认', () => {
    expect(logoutLoss(0, [])).toBeNull();
    expect(logoutLoss(0, [op('checkout', 'applied'), op('cancel', 'rejected')])).toBeNull();
  });

  it('有同步不上去的购物车修改：写明有几项', () => {
    expect(logoutLoss(3, [])).toEqual({ cartChanges: 3, checkouts: 0, cancels: 0 });
  });

  it('有待提交的下单与取消（含提交到一半的）：各写明几项', () => {
    expect(
      logoutLoss(0, [
        op('checkout', 'queued'),
        op('checkout', 'sending'),
        op('cancel', 'queued'),
        op('cancel', 'applied')
      ])
    ).toEqual({ cartChanges: 0, checkouts: 2, cancels: 1 });
  });
});
