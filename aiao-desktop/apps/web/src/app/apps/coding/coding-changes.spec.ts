// @vitest-environment happy-dom

import '@angular/compiler';

import { DOCUMENT } from '@angular/common';
import { Component, Input, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';
import { configureServices } from '../../testing/angular';
import template from './coding-changes.html?raw';
import { CodingChanges } from './coding-changes';
import { CODING_SESSION } from './coding-session';
import type { WorktreeChanges, WorktreeDiff } from './coding-worktree-review';

@Component({ selector: 'app-coding-edit-review', template: '<pre>{{ proposed }}</pre>' })
class EditReviewStub {
  @Input() previous: string | null = null;
  @Input() proposed: string | null = null;
  @Input() label = '';
}

const path = 'edit.txt';
const firstHead = 'a'.repeat(40);
const nextHead = 'b'.repeat(40);
const changes = (head: string, ...paths: string[]): WorktreeChanges => ({
  head,
  files: paths.map(path => ({ path, kind: 'modified' })),
  hasMore: false
});

async function render() {
  const chat = {
    busy: signal(false),
    syncingWorktree: signal(false),
    canReviewWorktree: signal(true),
    connectionId: signal('first'),
    worktreeChanges: vi.fn<() => Promise<WorktreeChanges>>().mockResolvedValue(changes(firstHead, path)),
    worktreeDiff: vi
      .fn<(path: string, head: string) => Promise<WorktreeDiff>>()
      .mockResolvedValue({ previous: 'original', current: 'first edit' })
  };
  configureServices([
    { provide: DOCUMENT, useValue: document },
    { provide: CODING_SESSION, useValue: chat }
  ]);
  TestBed.overrideComponent(CodingChanges, {
    set: { imports: [EditReviewStub], template, templateUrl: undefined, styleUrl: undefined }
  });
  const fixture = TestBed.createComponent(CodingChanges);
  vi.spyOn(fixture.componentInstance, 'localCheckoutAvailable').mockReturnValue(false);
  const root = fixture.nativeElement as HTMLElement;
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  const press = async (label: string) => {
    const button = Array.from(root.querySelectorAll('button')).find(item => item.textContent?.includes(label));
    expect(button, label).toBeDefined();
    button?.click();
    await settle();
  };
  const ready = () =>
    vi.waitFor(() => {
      fixture.detectChanges();
      expect(root.querySelector('section')?.getAttribute('aria-busy')).toBe('false');
    });
  await ready();
  return { chat, root, settle, press, ready };
}

it('刷新后使用新的 HEAD 重读所选文件，提交后收起旧差异', async () => {
  const { chat, root, press, ready } = await render();
  await press(path);
  await ready();
  expect(root.textContent).toContain('first edit');
  chat.worktreeChanges.mockResolvedValueOnce(changes(nextHead, path));
  chat.worktreeDiff.mockResolvedValueOnce({ previous: 'first edit', current: 'second edit' });
  await press('apps.coding.refreshChanges');
  await ready();
  expect(chat.worktreeDiff).toHaveBeenLastCalledWith(path, nextHead);
  expect(root.querySelector('button[aria-pressed="true"]')?.textContent).toContain(path);
  expect(root.querySelector('pre')?.textContent).toContain('second edit');

  chat.worktreeChanges.mockResolvedValueOnce(changes(nextHead));
  await press('apps.coding.refreshChanges');
  await ready();
  expect(root.textContent).toContain('apps.coding.changesEmpty');
  expect(root.textContent).not.toContain('second edit');
  expect(chat.worktreeDiff).toHaveBeenCalledTimes(2);
});

it('切换运行环境后丢弃旧网关尚未返回的差异', async () => {
  const { chat, root, press, settle, ready } = await render();
  const stale = Promise.withResolvers<WorktreeDiff>();
  chat.worktreeDiff.mockReturnValueOnce(stale.promise);
  await press(path);

  chat.worktreeChanges.mockResolvedValueOnce(changes(nextHead, path));
  chat.worktreeDiff.mockResolvedValueOnce({ previous: 'other base', current: 'other edit' });
  chat.connectionId.set('second');
  await ready();
  expect(root.querySelector('button[aria-pressed="true"]')).toBeNull();
  await press(path);
  await ready();
  expect(chat.worktreeDiff).toHaveBeenLastCalledWith(path, nextHead);
  expect(root.textContent).toContain('other edit');

  stale.resolve({ previous: null, current: 'stale edit' });
  await settle();
  expect(root.textContent).toContain('other edit');
  expect(root.textContent).not.toContain('stale edit');
});

it('回合在预览读取期间结束时，等读取结束后刷新差异', async () => {
  const { chat, root, press, settle, ready } = await render();
  chat.busy.set(true);
  await settle();
  const stale = Promise.withResolvers<WorktreeDiff>();
  chat.worktreeDiff.mockReturnValueOnce(stale.promise);
  await press(path);

  chat.worktreeChanges.mockResolvedValueOnce(changes(nextHead, path));
  chat.worktreeDiff.mockResolvedValueOnce({ previous: 'original', current: 'turn edit' });
  chat.busy.set(false);
  await settle();
  stale.resolve({ previous: 'original', current: 'first edit' });
  await ready();
  expect(chat.worktreeDiff).toHaveBeenLastCalledWith(path, nextHead);
  expect(root.textContent).toContain('turn edit');
});
