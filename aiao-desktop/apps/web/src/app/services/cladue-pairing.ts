import { Injectable, computed, inject } from '@angular/core';

import { Preferences } from '../data/preferences';
import { isLoopbackGatewayOrigin } from './remote-targets';

export const CLADUE_PAIRING_KEY = 'cladue.pairing.v1';

export interface LocalCladuePairingRecord {
  readonly port: string;
  readonly code: string;
}

/** 已登记的本机网关必须和原登记 ID、来源一同恢复。 */
interface RegisteredCladuePairingTarget {
  readonly targetId: string;
  readonly origin: string;
}

export type CladuePairingTarget = Pick<LocalCladuePairingRecord, 'port'> | RegisteredCladuePairingTarget;
export type CladuePairingRecord =
  LocalCladuePairingRecord | (RegisteredCladuePairingTarget & { readonly code: string });

const PORT = /^[1-9]\d{0,4}$/u;
const CODE = /^[A-Za-z0-9_-]{8,64}$/u;

/** 只接受回环网关与 8–64 位配对码；损坏或未知的值视为没有。 */
export function readCladuePairing(value: unknown): CladuePairingRecord | null {
  if (!value || typeof value !== 'object') return null;
  const { code, port, targetId, origin } = value as Partial<LocalCladuePairingRecord & RegisteredCladuePairingTarget>;
  if (typeof code !== 'string' || !CODE.test(code)) return null;
  if (typeof port === 'string' && PORT.test(port) && Number(port) <= 65535) return { port, code };
  if (
    typeof targetId === 'string' &&
    targetId.length > 0 &&
    typeof origin === 'string' &&
    isLoopbackGatewayOrigin(origin)
  )
    return { targetId, origin, code };
  return null;
}

interface StoredPairings {
  readonly activeKey: string | null;
  readonly records: readonly CladuePairingRecord[];
}

function pairingKey(target: CladuePairingTarget): string {
  return 'port' in target ? target.port : JSON.stringify([target.targetId, target.origin]);
}

function readPairings(value: unknown): StoredPairings {
  const previous = readCladuePairing(value);
  if (previous) return { activeKey: pairingKey(previous), records: [previous] };
  if (!value || typeof value !== 'object') return { activeKey: null, records: [] };
  const {
    activePort,
    activeKey = activePort,
    records
  } = value as Partial<StoredPairings> & { activePort?: string | null };
  if (!Array.isArray(records)) return { activeKey: null, records: [] };
  const byKey = new Map<string, CladuePairingRecord>();
  for (const item of records) {
    const record = readCladuePairing(item);
    if (!record) continue;
    const key = pairingKey(record);
    if (!byKey.has(key)) byKey.set(key, record);
  }
  return {
    activeKey: typeof activeKey === 'string' && byKey.has(activeKey) ? activeKey : null,
    records: [...byKey.values()]
  };
}

/** 存在记住的本机配对码且尚未连接时自动发起连接；本机库不可用或已连接（或在连接中）则静默跳过。 */
export function autoConnectWithRememberedPairing(
  pairing: { readonly ready: Promise<unknown>; record(): CladuePairingRecord | null },
  ready: () => boolean,
  connect: (record: CladuePairingRecord) => void | Promise<unknown>
): void {
  void pairing.ready
    .then(() => {
      const record = pairing.record();
      if (record && !ready()) return connect(record);
    })
    .catch(() => undefined);
}

const present = (value: unknown): value is unknown => value !== undefined;

/**
 * 本机网关配对码的记住与清除（D-33）：只存配对码，不存会话凭据；
 * 值写入 `SystemPreference`，桌面备份在快照前摘除该行（见 `DesktopBackup.export`）。
 */
@Injectable()
export class CladuePairing {
  private readonly preferences = inject(Preferences);
  private readonly state = computed(() => readPairings(this.preferences.get(CLADUE_PAIRING_KEY, present)));

  readonly ready: Promise<unknown> = this.preferences.ready;
  readonly records = computed(() => this.state().records);
  readonly localRecords = computed(() => this.records().filter(record => 'port' in record));
  readonly record = computed(() => {
    const { records, activeKey } = this.state();
    return records.find(record => pairingKey(record) === activeKey) ?? null;
  });

  async remember(value: CladuePairingRecord): Promise<void> {
    const record = readCladuePairing(value);
    if (!record) return;
    const key = pairingKey(record);
    return this.preferences.update(CLADUE_PAIRING_KEY, present, value => ({
      activeKey: key,
      records: [record, ...readPairings(value).records.filter(item => pairingKey(item) !== key)]
    }));
  }

  clear(target: CladuePairingTarget, code?: string): Promise<void> {
    const key = pairingKey(target);
    return this.preferences.update(CLADUE_PAIRING_KEY, present, value => {
      const { activeKey, records } = readPairings(value);
      const kept = records.filter(record => pairingKey(record) !== key || (code !== undefined && record.code !== code));
      const nextActiveKey = kept.some(record => pairingKey(record) === activeKey) ? activeKey : null;
      return kept.length ? { activeKey: nextActiveKey, records: kept } : null;
    });
  }
}
