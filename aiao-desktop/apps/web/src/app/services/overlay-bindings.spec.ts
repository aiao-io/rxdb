import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { configureServices } from '../testing/angular';
import { OverlayBindings, type OverlayBindingInput } from './overlay-bindings';

const RENEW_BEFORE_MS = 30_000;

function setup() {
  configureServices([OverlayBindings]);
  return TestBed.inject(OverlayBindings);
}

const input = (overrides: Partial<OverlayBindingInput> = {}): OverlayBindingInput => ({
  projectId: 'work1',
  gatewayOrigin: 'http://127.0.0.1:4411',
  workbenchOrigin: 'https://vscode.aiao.io',
  issue: () => Promise.resolve({ token: 'a'.repeat(43), expiresAt: Date.now() + 60_000 }),
  ...overrides
});

describe('OverlayBindings', () => {
  it('绑定后立刻换发票据并派生出宿主页地址，注销后撤下', async () => {
    const bindings = setup();
    const issued = vi.fn(() => Promise.resolve({ token: 'b'.repeat(43), expiresAt: Date.now() + 60_000 }));
    const stop = bindings.bind(input({ issue: issued }));
    expect(issued).toHaveBeenCalledTimes(1);
    await Promise.resolve();
    await Promise.resolve();
    const binding = bindings.bindings()[0];
    expect(binding).toMatchObject({
      projectId: 'work1',
      hostPageUrl: 'http://127.0.0.1:4411/overlay-host.html',
      ticketOrigin: 'https://vscode.aiao.io'
    });
    expect(bindings.forProject('work1')()).toEqual(binding);
    expect(bindings.forProject('other')()).toBeUndefined();
    stop();
    expect(bindings.bindings()).toEqual([]);
    expect(bindings.forProject('work1')()).toBeUndefined();
  });

  it('票据临近过期时自动换发，失败不撤下旧绑定', async () => {
    vi.useFakeTimers();
    try {
      const bindings = setup();
      let expiry = Date.now() + RENEW_BEFORE_MS - 1_000;
      let latest = { token: 'c'.repeat(43), expiresAt: expiry };
      const issued = vi.fn(() => Promise.resolve(latest));
      bindings.bind(input({ issue: issued }));
      await vi.advanceTimersByTimeAsync(0);
      await Promise.resolve();
      expect(bindings.bindings()[0].ticket).toBe('c'.repeat(43));
      latest = { token: 'd'.repeat(43), expiresAt: (expiry += 60_000) };
      await vi.advanceTimersByTimeAsync(10_000);
      await Promise.resolve();
      expect(issued).toHaveBeenCalledTimes(2);
      expect(bindings.bindings()[0].ticket).toBe('d'.repeat(43));
      issued.mockRejectedValueOnce(new Error('Gateway unavailable'));
      await vi.advanceTimersByTimeAsync(60_000);
      await Promise.resolve();
      expect(bindings.bindings()[0].ticket).toBe('d'.repeat(43));
    } finally {
      vi.useRealTimers();
    }
  });

  it('重复绑定同一项目只保留一份，注销不残留', async () => {
    const bindings = setup();
    const issue = vi.fn(() => Promise.resolve({ token: 'e'.repeat(43), expiresAt: Date.now() + 60_000 }));
    const stop = bindings.bind(input({ issue }));
    await Promise.resolve();
    await Promise.resolve();
    const refreshed = bindings.bind(input({ issue, projectId: 'work1' }));
    await Promise.resolve();
    await Promise.resolve();
    expect(bindings.bindings()).toHaveLength(1);
    refreshed();
    stop();
    expect(bindings.bindings()).toEqual([]);
  });
});
