import { Injectable, computed, inject } from '@angular/core';

import { Preferences } from '../data/preferences';

export const CLADUE_PAIRING_KEY = 'cladue.pairing.v1';

export interface CladuePairingRecord {
  readonly port: string;
  readonly code: string;
}

const PORT = /^[1-9]\d{0,4}$/u;
const CODE = /^[A-Za-z0-9_-]{8,64}$/u;

/** 只接受本机网关（回环 http 端口）与 8–64 位配对码；损坏或未知的值视为没有。 */
export function readCladuePairing(value: unknown): CladuePairingRecord | null {
  if (!value || typeof value !== 'object') return null;
  const row = value as Partial<CladuePairingRecord>;
  if (
    typeof row.port !== 'string' ||
    !PORT.test(row.port) ||
    Number(row.port) > 65535 ||
    typeof row.code !== 'string' ||
    !CODE.test(row.code)
  )
    return null;
  return { port: row.port, code: row.code };
}

/** 存在记住的本机配对码且尚未连接时自动发起连接；本机库不可用或已连接（或在连接中）则静默跳过。 */
export function autoConnectWithRememberedPairing(
  pairing: { readonly ready: Promise<unknown>; record(): CladuePairingRecord | null },
  ready: () => boolean,
  connect: (port: string, code: string) => void
): void {
  void pairing.ready
    .then(() => {
      const record = pairing.record();
      if (record && !ready()) connect(record.port, record.code);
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

  /** 本机库整表读入时完成；库不可用时拒绝。 */
  readonly ready: Promise<unknown> = this.preferences.ready;
  readonly record = computed(() => readCladuePairing(this.preferences.get(CLADUE_PAIRING_KEY, present)));

  /** 新配对成功即覆盖旧的记住记录。 */
  remember(port: string, code: string): Promise<void> {
    return this.preferences.set(CLADUE_PAIRING_KEY, { port, code });
  }

  clear(): Promise<void> {
    return this.preferences.set(CLADUE_PAIRING_KEY, null);
  }
}
