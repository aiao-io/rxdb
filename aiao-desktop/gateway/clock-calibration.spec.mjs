import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clockOffsetBounds, conservativeLatency } from './test-support/clock-calibration.mjs';

test('取往返区间的交集，保留时间戳取整误差', () => {
  const bounds = clockOffsetBounds([
    { sentAt: 1000, receivedAt: 1030, gatewayTime: 1200 },
    { sentAt: 1040, receivedAt: 1046, gatewayTime: 1238 }
  ]);
  assert.deepEqual(bounds, { lowerMs: 191, upperMs: 199 });
  assert.equal(conservativeLatency(1200, 1070, bounds), 69);
});

test('拒绝缺失、回拨及前后不可能对应同一时钟偏差的采样', () => {
  assert.throws(() => clockOffsetBounds([]), /clock samples/);
  assert.throws(() => clockOffsetBounds([{ sentAt: 3, receivedAt: 2, gatewayTime: 8 }]), /clock sample/);
  assert.throws(() => clockOffsetBounds([{ sentAt: 1, receivedAt: 2, gatewayTime: NaN }]), /clock sample/);
  assert.throws(
    () =>
      clockOffsetBounds([
        { sentAt: 1, receivedAt: 2, gatewayTime: 5 },
        { sentAt: 3, receivedAt: 4, gatewayTime: 20 }
      ]),
    /clock offset/
  );
});
