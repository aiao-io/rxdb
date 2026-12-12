// @vitest-environment happy-dom

import '@angular/compiler';

import { DOCUMENT } from '@angular/common';
import { Component, Input, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { WindowManager } from '../services/window-manager';
import { configureServices } from '../testing/angular';
import { FocusTrap } from './focus-trap';

/*
 * 这里的 vitest 是纯 JIT，没有 Angular CLI 给信号输入补 `@Input({ isSignal: true })` 的编译期转换；
 * 照那个转换的做法补上，宿主模板才能绑定陷阱的两个输入。
 */
for (const name of ['appFocusTrap', 'trapInitialFocus']) {
  Input({ isSignal: true } as unknown as Input)(FocusTrap.prototype, name);
}

@Component({
  imports: [FocusTrap],
  template: `
    <button id="outside" type="button">Outside</button>
    <button id="clock" type="button">Clock</button>
    @if (shown()) {
      <div id="panel" [appFocusTrap]="open()">
        <button id="head" type="button">Head</button>
        @if (cleared()) {
          <p>Empty</p>
        } @else {
          <div id="list">
            @for (item of items(); track item) {
              <button [id]="item" type="button">{{ item }}</button>
            }
          </div>
        }
      </div>
    }
  `
})
class TrapHost {
  readonly shown = signal(false);
  readonly open = signal(true);
  readonly cleared = signal(false);
  readonly items = signal(['a', 'b', 'c']);
}

async function setup() {
  const windows = { focusFront: vi.fn() };
  configureServices([
    { provide: DOCUMENT, useValue: document },
    { provide: WindowManager, useValue: windows }
  ]);
  const fixture = TestBed.createComponent(TrapHost);
  const host = fixture.componentInstance;
  const root = fixture.nativeElement as HTMLElement;
  const settle = async () => {
    await fixture.whenStable();
    await Promise.resolve();
  };
  await settle();
  const button = (id: string) => root.querySelector<HTMLButtonElement>(`#${id}`)!;
  const focused = () => (document.activeElement as HTMLElement | null)?.id;
  const open = async (opener: string) => {
    button(opener).focus();
    host.shown.set(true);
    await settle();
  };
  return { fixture, host, root, windows, settle, button, focused, open };
}

const tab = (target: HTMLElement, shiftKey = false) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', shiftKey, bubbles: true, cancelable: true }));

describe('FocusTrap 焦点陷阱', () => {
  it('出现时焦点进入浮层，Tab 在两端绕回，关闭时把焦点还给打开它的元素', async () => {
    const { host, button, focused, open, settle } = await setup();
    await open('clock');
    expect(focused()).toBe('head');
    button('c').focus();
    expect(tab(button('c'))).toBe(false);
    expect(focused()).toBe('head');
    expect(tab(button('head'), true)).toBe(false);
    expect(focused()).toBe('c');
    host.open.set(false);
    await settle();
    expect(focused()).toBe('clock');
  });

  it('拿着焦点的元素被移除、焦点掉回 body：接到原位置之后的下一个元素，后面没有就接到前一个', async () => {
    const { host, button, focused, open, settle } = await setup();
    await open('clock');
    button('b').focus();
    host.items.set(['a', 'c']);
    await settle();
    expect(focused()).toBe('c');
    host.items.set(['a']);
    await settle();
    expect(focused()).toBe('a');
  });

  it('整段内容被换掉（清除全部）时接到原位置之前最近的元素，Tab 仍留在浮层里', async () => {
    const { host, button, focused, open, settle } = await setup();
    await open('clock');
    button('b').focus();
    host.cleared.set(true);
    await settle();
    expect(focused()).toBe('head');
    expect(tab(button('head'))).toBe(false);
    expect(focused()).toBe('head');
  });

  it('组件自己已经把焦点放到别处，或陷阱已经失效（关闭中）时不插手', async () => {
    const { host, button, focused, open, settle } = await setup();
    await open('clock');
    button('b').focus();
    host.items.set(['a', 'c']);
    button('outside').focus();
    await settle();
    expect(focused()).toBe('outside');

    button('a').focus();
    host.open.set(false);
    await settle();
    expect(focused()).toBe('clock');
    button('c').focus();
    host.items.set(['a']);
    await settle();
    expect(document.activeElement).toBe(document.body);
  });

  it('关闭途中重新打开：焦点重新进入浮层，再次关闭把焦点还给重新打开它的元素', async () => {
    const { host, button, focused, open, settle } = await setup();
    await open('clock');
    host.open.set(false);
    await settle();
    expect(focused()).toBe('clock');

    button('outside').focus();
    host.open.set(true);
    await settle();
    expect(focused()).toBe('head');
    host.open.set(false);
    await settle();
    expect(focused()).toBe('outside');
  });

  it('打开前页面上没有焦点（没有可还的元素）时，关闭把焦点交给前台窗口', async () => {
    const { host, windows, focused, settle } = await setup();
    host.shown.set(true);
    await settle();
    expect(focused()).toBe('head');
    host.open.set(false);
    await settle();
    expect(windows.focusFront).toHaveBeenCalledOnce();
  });
});
