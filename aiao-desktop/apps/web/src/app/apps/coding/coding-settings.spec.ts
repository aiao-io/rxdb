// @vitest-environment happy-dom

import '@angular/compiler';

import { DOCUMENT } from '@angular/common';
import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
  SelectValue
} from '@ui-sdk/angular/select';
import { expect, it, vi } from 'vitest';
import { CladuePairing } from '../../services/cladue-pairing';
import { DesktopWindow } from '../../services/desktop-window';
import { RemoteTargets } from '../../services/remote-targets';
import { WindowManager } from '../../services/window-manager';
import { FocusTrap } from '../../shared/focus-trap';
import { configureServices } from '../../testing/angular';
import { CodingModelControls } from './coding-model-controls';
import modelControlsTemplate from './coding-model-controls.html?raw';
import { CODING_SESSION, type CodingChoiceSettings } from './coding-session';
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
    environmentSwitch: signal<string | null>(null),
    canSwitchSession: signal(true),
    canSubmitToProject: signal(true),
    settings: signal<CodingChoiceSettings | null>(null),
    refreshModels: vi.fn(),
    worktreePath: signal<string | null>(null),
    selectModel: vi.fn(),
    selectEffort: vi.fn(),
    disconnect: vi.fn(),
    disconnectAndForget: vi.fn(),
    connect: vi.fn<() => Promise<void>>().mockResolvedValue(undefined),
    switchEnvironment: vi.fn<() => Promise<boolean>>().mockResolvedValue(true)
  };
}

async function render(remembered: { port: string; code: string } | null = null) {
  const chat = fakeChat();
  const windows = { close: vi.fn(), focusFront: vi.fn() };
  const back = vi.fn();
  const pairing = {
    record: signal<{ port: string; code: string } | null>(remembered),
    localRecords: signal(remembered ? [remembered] : [])
  };
  configureServices([
    { provide: DOCUMENT, useValue: document },
    { provide: CODING_SESSION, useValue: chat },
    { provide: WindowManager, useValue: windows },
    { provide: DesktopWindow, useValue: { id: 'coding-window' } },
    { provide: RemoteTargets, useValue: { entries: () => [] } },
    { provide: CladuePairing, useValue: pairing }
  ]);
  TestBed.overrideComponent(CodingSettings, {
    set: {
      // Icon 不注册：JIT 下它的必需 signal input 会抛 NG0950，模板里的 appIcon 保持普通属性即可。
      imports: [CodingModelControls, FocusTrap, RemoteTargetPaneStub],
      template,
      templateUrl: undefined,
      styleUrl: undefined
    }
  });
  TestBed.overrideComponent(CodingModelControls, {
    set: {
      imports: [Select, SelectContent, SelectItem, SelectItemIndicator, SelectTrigger, SelectValue],
      template: modelControlsTemplate,
      templateUrl: undefined,
      styleUrl: undefined
    }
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
  return { chat, windows, back, pairing, root, settle, buttons, pressText, pressLabel, escape };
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

it('打开时焦点进入弹窗，Tab 与 Shift+Tab 在弹窗两端绕回，不漏到被遮住的界面', async () => {
  const { root, buttons } = await render();
  const dialog = root.querySelector<HTMLElement>('[role="dialog"]');
  const close = buttons().find(item => item.getAttribute('aria-label') === 'apps.coding.settingsClose');
  const quit = buttons().find(item => item.textContent?.includes('apps.coding.quitApp'));
  expect(dialog?.hasAttribute('appFocusTrap')).toBe(true);
  expect(document.activeElement).toBe(close);
  const tab = (from: HTMLElement, shiftKey: boolean) => {
    from.focus();
    const event = new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true });
    from.dispatchEvent(event);
    return event.defaultPrevented;
  };
  expect(tab(quit!, false)).toBe(true);
  expect(document.activeElement).toBe(close);
  expect(tab(close!, true)).toBe(true);
  expect(document.activeElement).toBe(quit);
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

it('本机网关已连接时显示断开连接按钮，点断开同时清除记住的配对码', async () => {
  const { chat, root, settle, pressText } = await render({ port: '4411', code: 'abc123-EFG' });
  chat.ready.set(true);
  chat.status.set('connected');
  await settle();
  expect(root.querySelector('input[inputmode="numeric"]')).toBeNull();
  await pressText('apps.coding.disconnect');
  expect(chat.disconnectAndForget).toHaveBeenCalledTimes(1);
});

it('可从已保存的运行时直接连接对应端口', async () => {
  const { chat, pairing, pressText, settle } = await render({ port: '4411', code: 'first-code' });
  pairing.localRecords.set([
    { port: '4411', code: 'first-code' },
    { port: '4414', code: 'second-code' }
  ]);
  await settle();
  await pressText('4414');
  expect(chat.connect).toHaveBeenCalledWith('4414', 'second-code');
});

it('已记住本机配对码时工作区卡片显示自动连接说明', async () => {
  const { root } = await render({ port: '4411', code: 'abc123-EFG' });
  expect(root.textContent).toContain('apps.coding.pairingRemembered');
});

it('没有记住的配对码时不显示自动连接说明', async () => {
  const { root } = await render();
  expect(root.textContent).not.toContain('apps.coding.pairingRemembered');
});

it('退出应用保留已经记住的配对码', async () => {
  const { chat, pressText } = await render({ port: '4411', code: 'abc123-EFG' });
  await pressText('apps.coding.quitApp');
  expect(chat.disconnect).toHaveBeenCalledTimes(1);
  expect(chat.disconnectAndForget).not.toHaveBeenCalled();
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
  expect(root.querySelector('[uiSelect]')).toBeNull();
});

it('连接后按网关白名单渲染模型与强度选项，选择时逐字段发送', async () => {
  const { chat, root, settle } = await render();
  chat.ready.set(true);
  chat.settings.set({
    models: ['claude-opus-5-5', 'claude-haiku-5-5'],
    modelCatalog: 'ready',
    efforts: ['low', 'max'],
    model: null,
    effort: 'low'
  });
  await settle();
  expect(root.textContent).not.toContain('apps.coding.modelUnavailable');
  const triggers = () => Array.from(root.querySelectorAll<HTMLButtonElement>('[uiSelectTrigger]'));
  /* 弹出菜单挂在组件根之外，且未打开的下拉以 `hidden` 留在文档里，按可见项找。 */
  const pick = (text: string): HTMLElement => {
    const option = Array.from(document.querySelectorAll<HTMLElement>('[uiSelectItem]')).find(
      item => item.textContent?.includes(text) && !item.closest('[hidden]')
    );
    expect(option, text).toBeDefined();
    return option!;
  };
  expect(triggers()).toHaveLength(2);
  triggers()[0].click();
  await settle();
  pick('claude-opus-5-5').click();
  await settle();
  expect(chat.selectModel).toHaveBeenCalledWith('claude-opus-5-5');
  triggers()[1].click();
  await settle();
  pick('apps.coding.defaultEffort').click();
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
