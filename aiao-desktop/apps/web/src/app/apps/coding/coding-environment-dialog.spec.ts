// @vitest-environment happy-dom

import '@angular/compiler';

import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';
import { RemoteTargets } from '../../services/remote-targets';
import { WindowManager } from '../../services/window-manager';
import { FocusTrap } from '../../shared/focus-trap';
import { configureServices } from '../../testing/angular';
import { CodingEnvironmentDialog } from './coding-environment-dialog';
import template from './coding-environment-dialog.html?raw';

async function render() {
  const back = vi.fn();
  const localChosen = vi.fn();
  configureServices([
    { provide: DOCUMENT, useValue: document },
    { provide: WindowManager, useValue: { focusFront: vi.fn() } }
  ]);
  TestBed.overrideComponent(CodingEnvironmentDialog, {
    set: {
      // Icon 不注册：JIT 下它的必需 signal input 会抛 NG0950，模板里的 appIcon 保持普通属性即可。
      imports: [FocusTrap],
      providers: [{ provide: RemoteTargets, useValue: { register: vi.fn() } }],
      template,
      templateUrl: undefined,
      styleUrl: undefined
    }
  });
  const fixture = TestBed.createComponent(CodingEnvironmentDialog);
  fixture.componentInstance.back.subscribe(back);
  fixture.componentInstance.localChosen.subscribe(localChosen);
  const root = fixture.nativeElement as HTMLElement;
  const settle = async () => {
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  };
  await settle();
  const dialog = root.querySelector<HTMLElement>('[role="dialog"]')!;
  const buttons = () => Array.from(dialog.querySelectorAll('button'));
  const press = async (target: HTMLElement, key: string, shiftKey = false) => {
    const event = new KeyboardEvent('keydown', { key, shiftKey, bubbles: true, cancelable: true });
    target.dispatchEvent(event);
    await settle();
    return event;
  };
  return { back, localChosen, root, dialog, buttons, press, settle };
}

it('打开时焦点落在「使用这台电脑」，Tab 与 Shift+Tab 在对话框两端绕回', async () => {
  const { dialog, buttons, press } = await render();
  const [close, local, , cancel] = buttons();
  expect(dialog.getAttribute('aria-modal')).toBe('true');
  expect(document.activeElement).toBe(local);
  cancel.focus();
  expect((await press(cancel, 'Tab')).defaultPrevented).toBe(true);
  expect(document.activeElement).toBe(close);
  expect((await press(close, 'Tab', true)).defaultPrevented).toBe(true);
  expect(document.activeElement).toBe(cancel);
});

it('选择运行位置时按 Escape 关闭对话框', async () => {
  const { back, buttons, press } = await render();
  const event = await press(buttons()[1], 'Escape');
  expect(back).toHaveBeenCalledTimes(1);
  expect(event.defaultPrevented).toBe(true);
});

it('登记表单里按 Escape 只退回选择，不关闭对话框', async () => {
  const { back, dialog, buttons, press, settle } = await render();
  buttons()[2].click();
  await settle();
  const name = dialog.querySelector<HTMLInputElement>('input[name="name"]');
  expect(name).not.toBeNull();
  await press(name!, 'Escape');
  expect(back).not.toHaveBeenCalled();
  expect(dialog.querySelector('form')).toBeNull();

  buttons()[2].click();
  await settle();
  await press(buttons()[0], 'Escape');
  expect(back).not.toHaveBeenCalled();
  expect(dialog.querySelector('form')).toBeNull();
});

it('输入法组字中的 Escape 不关闭对话框', async () => {
  const { back, buttons, settle } = await render();
  buttons()[1].dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', isComposing: true, bubbles: true, cancelable: true })
  );
  await settle();
  expect(back).not.toHaveBeenCalled();
});
