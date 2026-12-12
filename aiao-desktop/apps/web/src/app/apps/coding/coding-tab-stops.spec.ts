import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/** 按钮、展开摘要与带地址的链接的开标签；属性值里的 `>` 不会截断匹配。 */
const CLICKABLE = /<(button|summary|a)(?=[\s>])((?:"[^"]*"|'[^']*'|[^'">])*)>/g;

const files = readdirSync(import.meta.dirname).filter(
  file => file.endsWith('.html') || (file.endsWith('.ts') && !file.endsWith('.spec.ts'))
);
const source = (file: string): string => readFileSync(join(import.meta.dirname, file), 'utf8');

describe('编码应用的键盘可达性（AGENTS.md 前端约定）', () => {
  it('可点击的控件都显式写出 tabindex：WebKit 默认设置下没写的原生按钮会被 Tab 跳过', () => {
    const missing = files.flatMap(file =>
      [...source(file).matchAll(CLICKABLE)]
        .filter(
          ([, tag, attributes]) => (tag !== 'a' || /\bhref\b/u.test(attributes)) && !/\btabindex\b/u.test(attributes)
        )
        .map(([match]) => `${file}: ${match.replace(/\s+/gu, ' ').slice(0, 80)}`)
    );
    expect(missing).toEqual([]);
  });

  it('扫描确实读到了编码应用的模板', () => {
    expect(files).toContain('coding.html');
    expect(files).toContain('coding-settings.html');
    expect(files).toContain('coding-environment-dialog.html');
    expect(files).toContain('coding-changes.html');
    expect(files).toContain('coding-files.html');
    const total = files.reduce((sum, file) => sum + [...source(file).matchAll(CLICKABLE)].length, 0);
    expect(total).toBeGreaterThanOrEqual(80);
  });
});
