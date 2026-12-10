// @vitest-environment happy-dom

import { afterEach, describe, expect, it } from 'vitest';
import { bindDockedPanelFocus } from '../../layout/dock-focus.js';

afterEach(() => {
  document.body.replaceChildren();
});

function setup() {
  const opener = document.createElement('button');
  opener.textContent = '打开';
  const elsewhere = document.createElement('button');
  elsewhere.textContent = '别处';
  const panel = document.createElement('aside');
  const title = document.createElement('h2');
  title.tabIndex = -1;
  const inside = document.createElement('button');
  panel.append(title, inside);
  document.body.append(opener, elsewhere, panel);
  opener.focus();
  return { opener, elsewhere, panel, title, inside };
}

describe('bindDockedPanelFocus', () => {
  it('绑定时把焦点移到面板里的目标元素', () => {
    const { opener, title, panel } = setup();
    expect(document.activeElement).toBe(opener);
    bindDockedPanelFocus(panel, title);
    expect(document.activeElement).toBe(title);
  });

  it('解除时焦点还在面板里：还给打开前聚焦的元素', () => {
    const { opener, inside, title, panel } = setup();
    const release = bindDockedPanelFocus(panel, title);
    inside.focus();
    release();
    expect(document.activeElement).toBe(opener);
  });

  it('解除时面板已被移除（焦点落回 body）：同样还给打开前聚焦的元素', () => {
    const { opener, title, panel } = setup();
    const release = bindDockedPanelFocus(panel, title);
    panel.remove();
    expect(document.activeElement).toBe(document.body);
    release();
    expect(document.activeElement).toBe(opener);
  });

  it('焦点已经被用户移到页面别处：解除时不抢焦点', () => {
    const { elsewhere, title, panel } = setup();
    const release = bindDockedPanelFocus(panel, title);
    elsewhere.focus();
    release();
    expect(document.activeElement).toBe(elsewhere);
  });

  it('打开前聚焦的元素已不在文档里：解除时不报错，焦点留在 body', () => {
    const { opener, title, panel } = setup();
    const release = bindDockedPanelFocus(panel, title);
    opener.remove();
    panel.remove();
    expect(() => release()).not.toThrow();
    expect(document.activeElement).toBe(document.body);
  });

  it('打开前没有聚焦任何元素（body）：解除时不强行聚焦', () => {
    const { opener, title, panel } = setup();
    opener.blur();
    expect(document.activeElement).toBe(document.body);
    const release = bindDockedPanelFocus(panel, title);
    panel.remove();
    release();
    expect(document.activeElement).toBe(document.body);
  });
});
