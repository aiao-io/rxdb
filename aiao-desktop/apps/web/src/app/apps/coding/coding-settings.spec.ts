// @vitest-environment happy-dom

import '@angular/compiler';

import { DOCUMENT } from '@angular/common';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';
import { DesktopWindow } from '../../services/desktop-window';
import { RemoteTargets } from '../../services/remote-targets';
import { WindowManager } from '../../services/window-manager';
import { configureServices } from '../../testing/angular';
import { CODING_SESSION } from './coding-session';
import { CodingSettings } from './coding-settings';
import template from './coding-settings.html?raw';

@Component({ selector: 'app-remote-target-pane', template: '<p>remote-pane</p>' })
class RemoteTargetPaneStub {}

function fakeChat() {
  return {
    status: signal<'disconnected' | 'connected' | 'connecting'>('disconnected'),
    ready: signal(false),
    localPort: signal(''),
    targetId: signal<string | null>(null),
    canSwitchSession: signal(true),
    settings: signal<{
      models: readonly string[];
      efforts: readonly string[];
      model: string | null;
      effort: string | null;
    } | null>(null),
    worktreePath: signal<string | null>(null),
    selectModel: vi.fn(),
    selectEffort: vi.fn(),
    disconnect: vi.fn(),
    connect: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
    switchEnvironment: vi.fn<() => Promise<boolean>>().mockResolvedValue(true)
  };
}

async function render() {
  const chat = fakeChat();
  const windows = { close: vi.fn() };
  const back = vi.fn();
  configureServices([
    { provide: DOCUMENT, useValue: document },
    { provide: CODING_SESSION, useValue: chat },
    { provide: WindowManager, useValue: windows },
    { provide: DesktopWindow, useValue: { id: 'coding-window' } },
    { provide: RemoteTargets, useValue: { entries: () => [] } }
  ]);
  TestBed.overrideComponent(CodingSettings, {
    set: { imports: [RemoteTargetPaneStub], template, templateUrl: undefined, styleUrl: undefined }
  });
  const fixture = TestBed.createComponent(CodingSettings);
  fixture.componentInstance.back.subscribe(back);
  const root = fixture.nativeElement as HTMLElement;
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  await settle();
  const buttons = () => Array.from(root.querySelectorAll('button'));
  const pressText = async (label: string) => {
    const button = buttons().find(item => item.textContent?.includes(label));
    expect(button, label).toBeDefined();
    button?.click();
    await settle();
  };
  const pressLabel = async (label: string) => {
    const button = buttons().find(item => item.getAttribute('aria-label') === label);
    expect(button, label).toBeDefined();
    button?.click();
    await settle();
  };
  const escape = async () => {
    root.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    await settle();
  };
  return { chat, windows, back, root, settle, buttons, pressText, pressLabel, escape };
}

it('渲染设置弹窗：对话框、工作区、本地项目卡、远程项目配置与退出', async () => {
  const { root } = await render();
  const dialog = root.querySelector<HTMLElement>('[role="dialog"]');
  expect(dialog).toBeDefined();
  expect(dialog?.getAttribute('aria-modal')).toBe('true');
  expect(dialog?.getAttribute('aria-label')).toContain('apps.coding.settings');
  expect(dialog?.querySelector('h2')?.textContent).toContain('apps.coding.settings');
  expect(dialog?.textContent).toContain('apps.coding.workspace');
  expect(dialog?.textContent).toContain('apps.coding.localEnvironment');
  expect(root.querySelector('app-remote-target-pane')).toBeDefined();
  expect(root.textContent).toContain('remote-pane');
  expect(root.textContent).toContain('apps.coding.quitApp');
});

it('关闭按钮与 Escape 都触发 back', async () => {
  const { back, pressLabel, escape } = await render();
  await pressLabel('apps.coding.settingsClose');
  expect(back).toHaveBeenCalledTimes(1);
  await escape();
  expect(back).toHaveBeenCalledTimes(2);
});

it('未连接时本地项目卡提供端口与配对码并连接本机网关', async () => {
  const { chat, root, settle } = await render();
  const port = root.querySelector<HTMLInputElement>('input[inputmode="numeric"]');
  const code = root.querySelector<HTMLInputElement>('input[type="password"]');
  expect(port).toBeDefined();
  expect(code).toBeDefined();
  port!.value = '3789';
  code!.value = 'pair-code';
  const form = root.querySelector('form');
  expect(form).toBeDefined();
  form!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  await settle();
  expect(chat.connect).toHaveBeenCalledWith('3789', 'pair-code');
});

it('本机网关已连接时显示断开连接按钮', async () => {
  const { chat, root, settle, pressText } = await render();
  chat.ready.set(true);
  chat.status.set('connected');
  await settle();
  expect(root.querySelector('input[inputmode="numeric"]')).toBeNull();
  await pressText('apps.coding.disconnect');
  expect(chat.disconnect).toHaveBeenCalledTimes(1);
});

it('已连接远程目标时，本地项目卡改用切换环境连接', async () => {
  const { chat, root, settle } = await render();
  chat.ready.set(true);
  chat.status.set('connected');
  chat.targetId.set('remote-1');
  await settle();
  const port = root.querySelector<HTMLInputElement>('input[inputmode="numeric"]');
  const code = root.querySelector<HTMLInputElement>('input[type="password"]');
  expect(port).toBeDefined();
  port!.value = '3789';
  code!.value = 'pair-code';
  root.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  await settle();
  expect(chat.switchEnvironment).toHaveBeenCalledWith(expect.anything(), null, '3789', 'pair-code');
});

it('退出应用：断开网关并关闭窗口', async () => {
  const { chat, windows, pressText } = await render();
  await pressText('apps.coding.quitApp');
  expect(chat.disconnect).toHaveBeenCalledTimes(1);
  expect(windows.close).toHaveBeenCalledWith('coding-window');
});

it('未连接时模型分区显示不可用提示，不渲染下拉框', async () => {
  const { root } = await render();
  expect(root.textContent).toContain('apps.coding.modelUnavailable');
  expect(root.querySelector('select')).toBeNull();
});

it('连接后按网关白名单渲染模型与强度选项，选择时逐字段发送', async () => {
  const { chat, root, settle } = await render();
  chat.ready.set(true);
  chat.settings.set({
    models: ['claude-opus-5-5', 'claude-haiku-5-5'],
    efforts: ['low', 'max'],
    model: null,
    effort: 'low'
  });
  await settle();
  expect(root.textContent).not.toContain('apps.coding.modelUnavailable');
  const selects = Array.from(root.querySelectorAll('select'));
  expect(selects).toHaveLength(2);
  expect(Array.from(selects[0].options).map(option => [option.value, option.textContent])).toEqual([
    ['', 'apps.coding.defaultModel'],
    ['claude-opus-5-5', 'Opus 5.5'],
    ['claude-haiku-5-5', 'Haiku 5.5']
  ]);
  expect(Array.from(selects[1].options).map(option => [option.value, option.textContent])).toEqual([
    ['', 'apps.coding.defaultEffort'],
    ['low', 'apps.coding.effortLow'],
    ['max', 'apps.coding.effortMax']
  ]);
  selects[0].value = 'claude-opus-5-5';
  selects[0].dispatchEvent(new Event('change', { bubbles: true }));
  await settle();
  expect(chat.selectModel).toHaveBeenCalledWith('claude-opus-5-5');
  selects[1].value = '';
  selects[1].dispatchEvent(new Event('change', { bubbles: true }));
  await settle();
  expect(chat.selectEffort).toHaveBeenCalledWith(null);
});

it('已连接且网关报告任务工作树时显示工作树路径', async () => {
  const { chat, root, settle } = await render();
  chat.ready.set(true);
  chat.worktreePath.set('/srv/task-notebook');
  await settle();
  expect(root.textContent).toContain('apps.coding.worktreeInfo');
  expect(root.textContent).toContain('/srv/task-notebook');
  expect(root.textContent).toContain('apps.coding.worktreeScope');
  chat.worktreePath.set(null);
  await settle();
  expect(root.textContent).not.toContain('apps.coding.worktreeInfo');
});
