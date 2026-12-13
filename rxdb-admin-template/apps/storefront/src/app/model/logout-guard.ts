import { isOutstanding, type OperationRecord } from './operation-queue';

/** 退出前要说明会丢失的东西：只在本机的那些（购物车在服务端有一份，订单副本是只读的）。 */
export interface LogoutLoss {
  /** 还没同步上去的购物车修改（按记录计，同一次改动算一项）。 */
  readonly cartChanges: number;
  /** 待提交的下单。 */
  readonly checkouts: number;
  /** 待提交的取消。 */
  readonly cancels: number;
}

/**
 * 退出账号之前要不要确认（ADMIN-US-285 AC#9、ADMIN-US-286 AC#23，契约 C14「用户端」）：有同步不上去的购物车修改、
 * 待提交的下单或取消时，确认框写明各有几项、退出将丢失；都没有时直接退出。
 *
 * @param unsyncedCartChanges - 还没同步上去的购物车修改（退出前先自动同步一次之后再数）
 * @param operations - 待提交的操作
 * @returns 要确认时是会丢失的东西；不用确认时为 null
 */
export function logoutLoss(unsyncedCartChanges: number, operations: readonly OperationRecord[]): LogoutLoss | null {
  const outstanding = operations.filter(isOutstanding);
  const loss: LogoutLoss = {
    cartChanges: unsyncedCartChanges,
    checkouts: outstanding.filter(item => item.kind === 'checkout').length,
    cancels: outstanding.filter(item => item.kind === 'cancel').length
  };
  return loss.cartChanges + loss.checkouts + loss.cancels > 0 ? loss : null;
}
