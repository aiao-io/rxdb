import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const SINGLE_INPUT = /<button\b[^>]*\[appSwitch\]="([^"]+)"[^>]*>/g;
const LITERALS = new Set(['true', 'false']);

const panes = readdirSync(import.meta.dirname).filter(file => file.endsWith('-pane.ts'));
const source = (file: string): string => readFileSync(join(import.meta.dirname, file), 'utf8');

describe('设置面板里的开关', () => {
  it('没有用单向绑定去绑一个会变的表达式（点了只改外观、不写回状态）', () => {
    const oneWay = panes.flatMap(file =>
      [...source(file).matchAll(SINGLE_INPUT)]
        .filter(match => !LITERALS.has(match[1]) && !match[0].includes('(appSwitchChange)='))
        .map(match => `${file}: ${match[1]}`)
    );
    expect(oneWay).toEqual([]);
  });

  it('声音面板的 Mute 开关双向绑定到 system.muted', () => {
    expect(source('sound-pane.ts').includes('[(appSwitch)]="system.muted"')).toBe(true);
  });

  it('扫描确实读到了面板源码', () => {
    expect(panes).toContain('sound-pane.ts');
    expect(panes.length).toBeGreaterThanOrEqual(10);
  });
});
