import type { DesktopCapability } from '@aiao/orbit/desktop';
import { describe, expect, it, vi } from 'vitest';

import { testApps } from '../testing/desktop-apps';
import { supportedAppCapabilities } from './browser-app-support';
import type { DesktopAppManifest } from './desktop-apps';

const SAFARI = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 Version/27.2 Safari/605.1.15';
const SAFARI_IOS = 'Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Version/27.2 Mobile/15E148 Safari/604.1';
const CHROME_IOS = 'Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 CriOS/149.0 Mobile/15E148 Safari/604.1';
const CHROMIUM = 'Mozilla/5.0 AppleWebKit/537.36 Chrome/149.0.0.0 Safari/537.36';
const FIREFOX = 'Mozilla/5.0 Gecko/20100101 Firefox/149.0';

function remote(
  capabilities: readonly DesktopCapability[] = ['window', 'clipboard:read', 'clipboard:write']
): DesktopAppManifest {
  return {
    ...testApps().notes,
    kind: 'web',
    capabilities,
    web: {
      url: 'https://code.example/',
      version: 'online',
      allow: ['clipboard-read', 'clipboard-write'],
      readyTimeout: 60_000
    }
  } as DesktopAppManifest;
}

describe('supportedAppCapabilities', () => {
  it.each([CHROMIUM, `${CHROMIUM} Edg/149.0`, FIREFOX])('已验证的其他引擎保留清单全部能力：%s', userAgent => {
    expect(supportedAppCapabilities(remote(), userAgent)).toEqual(['window', 'clipboard:read', 'clipboard:write']);
  });

  it.each([SAFARI, SAFARI_IOS, CHROME_IOS])(
    'WebKit 在集成应用握手前撤下读取能力，保留写入与窗口：%s',
    userAgent => {
      const app = remote();
      expect(supportedAppCapabilities(app, userAgent)).toEqual(['window', 'clipboard:write']);
      expect(app.kind === 'web' && app.capabilities).toEqual(['window', 'clipboard:read', 'clipboard:write']);
    }
  );

  it('按清单授予其余能力，空清单默认拒绝', () => {
    expect(supportedAppCapabilities(remote(['window']), SAFARI)).toEqual(['window']);
    expect(supportedAppCapabilities(remote([]), SAFARI)).toEqual([]);
  });

  it('内置应用保留清单能力，系统入口的能力列表为空', () => {
    const apps = testApps();
    const builtin = { ...apps.notes, capabilities: ['clipboard:read'] } as DesktopAppManifest;
    expect(supportedAppCapabilities(builtin, SAFARI)).toEqual(['clipboard:read']);
    expect(supportedAppCapabilities(apps.launchpad, SAFARI)).toEqual([]);
  });

  it('默认从当前 navigator 识别环境，不尝试读取或探测用户剪贴板', () => {
    const readText = vi.fn();
    vi.stubGlobal('navigator', { userAgent: SAFARI, clipboard: { readText } });
    expect(supportedAppCapabilities(remote())).toEqual(['window', 'clipboard:write']);
    expect(readText).not.toHaveBeenCalled();
  });
});
