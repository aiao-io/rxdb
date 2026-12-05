import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mountLocalDataBanner } from './local-data-banner.js';

let window: Window;
beforeEach(() => {
  window = new Window();
  vi.stubGlobal('document', window.document);
});
afterEach(() => vi.unstubAllGlobals());

describe('本机数据的常驻横幅（ADMIN-US-237 AC#12）', () => {
  it('写明本机数据（未同步）、只在此设备、不进入工作台；是有名字的区域，没有关闭按钮；「回到工作台」到站点根', () => {
    const host = document.createElement('div') as unknown as HTMLElement;
    const navigate = vi.fn();
    const dispose = mountLocalDataBanner(host, { navigate });
    const banner = host.querySelector<HTMLElement>('[data-testid="local-data-banner"]')!;
    expect(banner.getAttribute('role')).toBe('region');
    const name = host.querySelector(`#${banner.getAttribute('aria-labelledby')!}`)?.textContent;
    expect(name).toBe('本机数据（未同步）');
    expect(banner.textContent).toContain('只在此设备上，不会进入工作台');
    expect([...banner.querySelectorAll('button')].map(node => node.textContent)).toEqual(['回到工作台']);
    host.querySelector<HTMLButtonElement>('[data-testid="local-data-back"]')!.click();
    expect(navigate).toHaveBeenCalledWith('/');
    dispose();
    expect(host.childElementCount).toBe(0);
  });

  it('随语言切换重绘', () => {
    const host = document.createElement('div') as unknown as HTMLElement;
    let listener: (() => void) | undefined;
    const english: Record<string, string> = { 'collaboration.本机数据（未同步）': 'Local data (not synced)' };
    let language = 'zh';
    const dispose = mountLocalDataBanner(host, {
      navigate: vi.fn(),
      translate: key => (language === 'en' ? (english[key] ?? key) : key.replace(/^collaboration\./, '')),
      subscribeLanguage: next => {
        listener = next;
        return () => (listener = undefined);
      }
    });
    expect(host.textContent).toContain('本机数据（未同步）');
    language = 'en';
    listener?.();
    expect(host.textContent).toContain('Local data (not synced)');
    dispose();
    expect(listener).toBeUndefined();
  });
});
