import '@angular/compiler';

import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { Preferences } from '../data/preferences';
import { configureServices } from '../testing/angular';
import {
  CLADUE_PAIRING_KEY,
  CladuePairing,
  autoConnectWithRememberedPairing,
  readCladuePairing
} from './cladue-pairing';

function fakePreferences(initial: Readonly<Record<string, unknown>> = {}) {
  const rows = signal<ReadonlyMap<string, unknown>>(new Map(Object.entries(initial)));
  return {
    ready: Promise.resolve(),
    get: (key: string, guard: (value: unknown) => unknown): unknown => {
      const value = rows().get(key);
      return guard(value) ? value : undefined;
    },
    set: vi.fn(async (key: string, value: unknown) => {
      rows.update(current => new Map(current).set(key, value));
    })
  };
}

describe('本机配对码的记录格式', () => {
  it('接受有效端口与配对码', () => {
    expect(readCladuePairing({ port: '4411', code: 'abc123-EFG' })).toEqual({ port: '4411', code: 'abc123-EFG' });
  });
  it('拒绝损坏、越界或未知的值', () => {
    for (const value of [
      null,
      'pairing',
      ['pairing'],
      { port: '4411' },
      { code: 'abc123-EFG' },
      { port: '0', code: 'abc123-EFG' },
      { port: '65536', code: 'abc123-EFG' },
      { port: '44a1', code: 'abc123-EFG' },
      { port: '4411', code: 'short' },
      { port: '4411', code: '中文中文中文中文' },
      { port: '4411', code: 'abc def' },
      { port: '4411', code: 'a'.repeat(65) }
    ]) {
      expect(readCladuePairing(value)).toBeNull();
    }
  });
});

describe('打开 cladue 时的自动连接', () => {
  it('存在记住的配对码且未连接时自动连接', async () => {
    const connect = vi.fn();
    autoConnectWithRememberedPairing(
      { ready: Promise.resolve(), record: () => ({ port: '4411', code: 'abc123-EFG' }) },
      () => false,
      connect
    );
    await Promise.resolve();
    expect(connect).toHaveBeenCalledWith('4411', 'abc123-EFG');
  });
  it('没有记住的配对码或已经连接时不自动连接', async () => {
    const connect = vi.fn();
    autoConnectWithRememberedPairing({ ready: Promise.resolve(), record: () => null }, () => false, connect);
    autoConnectWithRememberedPairing(
      { ready: Promise.resolve(), record: () => ({ port: '4411', code: 'abc123-EFG' }) },
      () => true,
      connect
    );
    await Promise.resolve();
    expect(connect).not.toHaveBeenCalled();
  });
  it('本机库不可用时静默放弃，不抛未处理拒绝', async () => {
    const connect = vi.fn();
    autoConnectWithRememberedPairing(
      { ready: Promise.reject(new Error('offline')), record: () => ({ port: '4411', code: 'abc123-EFG' }) },
      () => false,
      connect
    );
    await Promise.resolve();
    expect(connect).not.toHaveBeenCalled();
  });
});

describe('CladuePairing 服务', () => {
  function render(initial: Readonly<Record<string, unknown>> = {}) {
    const preferences = fakePreferences(initial);
    configureServices([CladuePairing, { provide: Preferences, useValue: preferences }]);
    return { pairing: TestBed.inject(CladuePairing), preferences };
  }

  it('记住后可以从本机库读回，新配对覆盖旧记录', async () => {
    const { pairing, preferences } = render();
    await pairing.remember('4411', 'first-code');
    expect(preferences.set).toHaveBeenCalledWith(CLADUE_PAIRING_KEY, { port: '4411', code: 'first-code' });
    expect(pairing.record()).toEqual({ port: '4411', code: 'first-code' });
    await pairing.remember('4412', 'second-code');
    expect(pairing.record()).toEqual({ port: '4412', code: 'second-code' });
  });

  it('清除后读不到记录；库里已有的损坏值也视为没有', async () => {
    const { pairing, preferences } = render({ [CLADUE_PAIRING_KEY]: { port: '0', code: 'bad value' } });
    expect(pairing.record()).toBeNull();
    await pairing.clear();
    expect(preferences.set).toHaveBeenCalledWith(CLADUE_PAIRING_KEY, null);
    expect(pairing.record()).toBeNull();
  });
});
