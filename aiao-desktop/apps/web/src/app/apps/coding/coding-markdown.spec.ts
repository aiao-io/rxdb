import { describe, expect, it } from 'vitest';
import { renderCodingMarkdown } from './coding-markdown';

function htmlOf(text: string): string {
  return renderCodingMarkdown(text)
    .map(part => part.html)
    .join('');
}

describe('编码对话 Markdown', () => {
  it('让标题、列表、表格、行内代码和引用式链接保持语义结构', () => {
    const rendered = htmlOf(
      '## 待办列表\n\n1. 修改 `app.ts` 的**标题**\n2. 看[说明][docs]\n\n' +
        '| 事项 | 状态 |\n| :--- | ---: |\n| 文档 | 完成 |\n\n[docs]: https://example.test/docs'
    );
    expect(rendered).toContain('<h2>待办列表</h2>');
    expect(rendered).toContain('<ol>');
    expect(rendered).toContain('<li>修改 <code>app.ts</code> 的<strong>标题</strong></li>');
    expect(rendered).toContain('href="https://example.test/docs"');
    /* WebKit 默认只 Tab 到带显式 tabindex 的元素：回复里的链接也要能用键盘到达。 */
    expect(rendered).toMatch(/<a href="https:\/\/example\.test\/docs"[^>]* tabindex="0">/u);
    expect(rendered).toContain('<div class="reply-table"><table>');
    expect(rendered).toContain('<th align="right">状态</th>');
    expect(rendered).toContain('<td align="left">文档</td>');
  });

  it('未闭合时已显示同一个代码块，闭合后仍能复制代码原文', () => {
    const source = '// 保留注释\n  const task = "水 & <茶>";';
    const start = `开始\n\n\`\`\`typescript extra-info\n${source}`;
    const inProgress = renderCodingMarkdown(start);
    const done = renderCodingMarkdown(`${start}\n\`\`\`\n\n完成`);
    expect(inProgress).toEqual(done.slice(0, 2));
    const code = done[1];
    expect(code).toMatchObject({ kind: 'code', language: 'typescript', source });
    expect(code.html).toContain('class="tok-comment">// 保留注释');
    expect(code.html).toContain('class="tok-keyword">const');
    expect(code.html).toContain('&quot;水 &amp; &lt;茶&gt;&quot;');
    expect(renderCodingMarkdown(`${start}\n\n\`\`\``)[1]).toMatchObject({ source: `${source}\n` });
  });

  it('未知语言与嵌套代码仍保留内容，不执行 HTML', () => {
    const source = '<img src=x>';
    expect(renderCodingMarkdown(`\`\`\`unknown\n${source}\n\`\`\``)).toEqual([
      { kind: 'code', language: 'unknown', source, html: '&lt;img src=x&gt;' }
    ]);
    expect(htmlOf('> ```js\n> const a = 1;\n> ```')).toContain('<blockquote>\n<pre><code>');
  });

  it('过长的代码块仍提供语言和可复制原文，但不实时高亮', () => {
    const source = `// ${'<'.repeat(16_384)}`;
    expect(renderCodingMarkdown(`\`\`\`ts\n${source}\n\`\`\``)).toEqual([
      { kind: 'code', language: 'ts', source, html: `// ${'&lt;'.repeat(16_384)}` }
    ]);
  });

  it('把 HTML 和图片描述当作文字，只有无凭据的 HTTP(S) 链接可点击', () => {
    const markdown = [
      '<img src="https://example.test/beacon" onerror="alert(1)">',
      '![<b>remote</b>](https://example.test/remote)',
      '[blocked](javascript:alert%281%29) [relative](/file) [private](https://me@example.test) [docs](https://example.test/doc)'
    ].join('\n\n');
    const rendered = htmlOf(markdown);
    expect(rendered).toContain('&lt;img');
    expect(rendered).toContain('&lt;b&gt;remote&lt;/b&gt;');
    expect(rendered).toContain('blocked relative private <a href="https://example.test/doc"');
    expect(rendered).toContain('rel="noopener noreferrer"');
    expect(rendered).not.toMatch(/<img|href="(?:javascript:|\/)/u);
  });

  it('实时纯文本没有渲染器额外产生的换行节点', () => {
    expect(renderCodingMarkdown('正在处理')).toEqual([{ kind: 'html', html: '<p>正在处理</p>' }]);
  });

  it('长消息保留全部原文并跳过实时解析', () => {
    const input = '<'.repeat(65_537);
    expect(htmlOf(input)).toBe(`<pre>${'&lt;'.repeat(input.length)}</pre>`);
  });
});
