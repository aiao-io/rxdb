import '@angular/compiler';

import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { SwUpdate, type VersionEvent, type VersionReadyEvent } from '@angular/service-worker';
import { Subject } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';

import { configureServices } from '../testing/angular';
import { WebUpdate } from './web-update';

interface FakeSwUpdate {
  readonly isEnabled: boolean;
  readonly versionUpdates: Subject<VersionEvent>;
  activateUpdate(): Promise<void>;
}

function createFakeSwUpdate(enabled = true): FakeSwUpdate & { activateUpdate: ReturnType<typeof vi.fn> } {
  return {
    isEnabled: enabled,
    versionUpdates: new Subject<VersionEvent>(),
    activateUpdate: vi.fn(async () => undefined)
  };
}

const versionReady = (): VersionReadyEvent => ({
  type: 'VERSION_READY',
  currentVersion: { hash: 'old' },
  latestVersion: { hash: 'new' }
});

const reloadDoc = (reload: () => void) => ({ defaultView: { location: { reload } } });

describe('网页版更新提醒', () => {
  it('SW 未启用时不订阅事件，更新标志保持 false', () => {
    const fake = createFakeSwUpdate(false);
    configureServices([WebUpdate, { provide: SwUpdate, useValue: fake }]);
    const update = TestBed.inject(WebUpdate);
    fake.versionUpdates.next(versionReady());
    expect(update.updateReady()).toBe(false);
  });

  it('VERSION_READY 事件置位更新标志', () => {
    const fake = createFakeSwUpdate();
    configureServices([WebUpdate, { provide: SwUpdate, useValue: fake }]);
    const update = TestBed.inject(WebUpdate);
    fake.versionUpdates.next(versionReady());
    expect(update.updateReady()).toBe(true);
  });

  it('检测到版本或安装失败的事件不置位', () => {
    const fake = createFakeSwUpdate();
    configureServices([WebUpdate, { provide: SwUpdate, useValue: fake }]);
    const update = TestBed.inject(WebUpdate);
    fake.versionUpdates.next({ type: 'VERSION_DETECTED', version: { hash: 'new' } });
    fake.versionUpdates.next({ type: 'VERSION_INSTALLATION_FAILED', version: { hash: 'new' }, error: 'boom' });
    expect(update.updateReady()).toBe(false);
  });

  it('重启时先请求接管新 SW，再刷新页面', () => {
    const fake = createFakeSwUpdate();
    const reload = vi.fn();
    configureServices([
      WebUpdate,
      { provide: SwUpdate, useValue: fake },
      { provide: DOCUMENT, useValue: reloadDoc(reload) }
    ]);
    const update = TestBed.inject(WebUpdate);
    update.restart();
    expect(fake.activateUpdate).toHaveBeenCalledTimes(1);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('接管失败也照常刷新页面，且没有未处理拒绝', async () => {
    const fake = createFakeSwUpdate();
    fake.activateUpdate.mockRejectedValue(new Error('activation failed'));
    const reload = vi.fn();
    configureServices([
      WebUpdate,
      { provide: SwUpdate, useValue: fake },
      { provide: DOCUMENT, useValue: reloadDoc(reload) }
    ]);
    const update = TestBed.inject(WebUpdate);
    update.restart();
    await Promise.resolve();
    expect(reload).toHaveBeenCalledTimes(1);
  });
});
