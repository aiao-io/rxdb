import { describe, expect, it } from 'vitest';
import { renderCodingMarkdown } from './coding-markdown';

describe('编码对话 Markdown', () => {
  it('渲染标题、列表、行内代码和流式代码块', () => {
    const rendered = renderCodingMarkdown('# Summary\n\n- Update `app.ts`\n\n```ts\nconst answer = 42;');
    expect(rendered).toContain('<h1>Summary</h1>');
    expect(rendered).toContain('<li>Update <code>app.ts</code></li>');
    expect(rendered).toContain('<code class="language-ts">const answer = 42;');
  });

  it('把 HTML 和图片描述当作文字，只有 HTTP(S) 链接可点击', () => {
    const markdown = [
      '<img src="https://example.test/beacon" onerror="alert(1)">',
      '![<b>remote</b>](https://example.test/remote)',
      '[blocked](javascript:alert%281%29) [relative](/file) [docs](https://example.test/doc)'
    ].join('\n\n');
    const rendered = renderCodingMarkdown(markdown);
    expect(rendered).toContain('&lt;img');
    expect(rendered).toContain('&lt;b&gt;remote&lt;/b&gt;');
    expect(rendered).toContain('blocked relative <a href="https://example.test/doc"');
    expect(rendered).toContain('rel="noopener noreferrer"');
    expect(rendered).not.toMatch(/<img|href="(?:javascript:|\/)/u);
  });

  it('实时纯文本没有渲染器额外产生的换行节点', () => {
    expect(renderCodingMarkdown('正在处理')).toBe('<p>正在处理</p>');
  });

  it('长消息保留全部原文并跳过实时解析', () => {
    const input = '<'.repeat(65_537);
    expect(renderCodingMarkdown(input)).toBe(`<pre>${'&lt;'.repeat(input.length)}</pre>`);
  });
});
