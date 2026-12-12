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
    update: vi.fn(async (key: string, guard: (value: unknown) => boolean, update: (value: unknown) => unknown) => {
      const previous = rows().get(key);
      rows.update(current => new Map(current).set(key, update(guard(previous) ? previous : undefined)));
    })
  };
}

describe('本机配对码的记录格式', () => {
  it('接受有效端口与配对码', () => {
    expect(readCladuePairing({ port: '4411', code: 'abc123-EFG' })).toEqual({ port: '4411', code: 'abc123-EFG' });
  });
  it.each(['http://127.0.0.1:4413', 'https://localhost', 'http://[::1]:4413'])('接受已登记的回环网关 %s', origin => {
    const record = { targetId: 'local-1', origin, code: 'abc123-EFG' };
    expect(readCladuePairing(record)).toEqual(record);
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
      { port: '4411', code: 'a'.repeat(65) },
      { targetId: 'local-1', origin: 'https://remote.example', code: 'abc123-EFG' },
      { targetId: 'local-1', origin: 'https://192.168.1.1:4413', code: 'abc123-EFG' },
      { targetId: 'local-1', origin: 'https://localhost:4413/path', code: 'abc123-EFG' },
      { targetId: 'local-1', origin: 'https://localhost@remote.example', code: 'abc123-EFG' },
      { origin: 'http://127.0.0.1:4413', code: 'abc123-EFG' }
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
    expect(connect).toHaveBeenCalledWith({ port: '4411', code: 'abc123-EFG' });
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

  it('读回旧版单条记录并追加新端口，自动连接总是选最后成功的一条', async () => {
    const first = { port: '4411', code: 'first-code' };
    const second = { port: '4412', code: 'second-code' };
    const { pairing } = render({ [CLADUE_PAIRING_KEY]: first });
    expect(pairing.record()).toEqual(first);
    await pairing.remember(second);
    expect(pairing.records()).toEqual([second, first]);
    expect(pairing.record()).toEqual(second);
    await pairing.remember({ ...first, code: 'new-code' });
    expect(pairing.records()).toEqual([{ ...first, code: 'new-code' }, second]);
    expect(pairing.record()).toEqual({ ...first, code: 'new-code' });
  });

  it('拒绝不会删除其他端口或另一次配对更新过的码，主动断开只忘记对应端口', async () => {
    const first = { port: '4411', code: 'first-code' };
    const second = { port: '4412', code: 'second-code' };
    const { pairing } = render({ [CLADUE_PAIRING_KEY]: { activePort: second.port, records: [second, first] } });
    expect(pairing.record()).toEqual(second);
    await pairing.clear(first, 'older-code');
    expect(pairing.records()).toEqual([second, first]);
    await pairing.clear(second);
    expect(pairing.records()).toEqual([first]);
    expect(pairing.record()).toBeNull();
    await pairing.clear(first, first.code);
    expect(pairing.records()).toEqual([]);
  });
  it('已登记的回环网关与本机端口是不同的记录，最近成功的一条用于自动连接', async () => {
    const port = { port: '4413', code: 'direct-code' };
    const target = { targetId: 'local-1', origin: 'http://127.0.0.1:4413', code: 'fixed-code' };
    const { pairing } = render({ [CLADUE_PAIRING_KEY]: port });
    await pairing.remember(target);
    expect(pairing.localRecords()).toEqual([port]);
    expect(pairing.record()).toEqual(target);
    await pairing.clear({ ...target, origin: 'http://127.0.0.1:4414' });
    expect(pairing.record()).toEqual(target);
    await pairing.clear(target, 'older-code');
    expect(pairing.record()).toEqual(target);
    await pairing.clear(target, target.code);
    expect(pairing.records()).toEqual([port]);
    expect(pairing.record()).toBeNull();
  });

  it('库里已有的损坏值视为没有', async () => {
    const { pairing } = render({ [CLADUE_PAIRING_KEY]: { port: '0', code: 'bad value' } });
    expect(pairing.records()).toEqual([]);
    expect(pairing.record()).toBeNull();
    await pairing.clear({ port: '0' });
    expect(pairing.record()).toBeNull();
  });
});
