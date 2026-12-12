import { describe, expect, it } from 'vitest';
import { desktopEdition, operatingSystemOf } from './desktop-info';

describe('关于本机的运行环境', () => {
  it('从当前桌面来源区分安装版和网页版', () => {
    expect(desktopEdition('tauri://localhost/')).toBe('apps.about.installedEdition');
    expect(desktopEdition('http://tauri.localhost/')).toBe('apps.about.installedEdition');
    expect(desktopEdition('https://desktop.example.test/')).toBe('apps.about.webEdition');
  });

  it.each([
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 'MacIntel', 0, 'macOS'],
    ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', 'MacIntel', 5, 'iPadOS'],
    ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)', 'iPhone', 5, 'iOS'],
    ['Mozilla/5.0 (Linux; Android 10)', 'Linux x86_64', 5, 'Android'],
    ['Mozilla/5.0 (Windows NT 10.0; Win64; x64)', 'Win32', 0, 'Windows'],
    ['Mozilla/5.0 (X11; CrOS x86_64)', 'Linux x86_64', 0, 'ChromeOS'],
    ['Mozilla/5.0 (X11; Linux x86_64)', 'Linux x86_64', 0, 'Linux'],
    ['Unknown browser', '', 0, undefined]
  ])('仅从客户端信号识别 %s 的系统名称', (agent, platform, touchPoints, system) => {
    expect(operatingSystemOf(agent, platform, touchPoints)).toBe(system);
  });
});
