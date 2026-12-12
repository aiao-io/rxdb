import { classHighlighter, highlightTree } from '@lezer/highlight';
import { parser as js } from '@lezer/javascript';
import { parser as json } from '@lezer/json';
import { parser as python } from '@lezer/python';
import { Marked, Renderer, type Tokens } from 'marked';

export interface CodingCodeBlock {
  readonly kind: 'code';
  readonly language: string;
  readonly source: string;
  readonly html: string;
}

type MarkdownBlock = CodingCodeBlock | { readonly kind: 'html'; readonly html: string };

const ts = js.configure({ dialect: 'ts' });
const codeParsers = new Map([
  ['js', js],
  ['javascript', js],
  ['mjs', js],
  ['cjs', js],
  ['ts', ts],
  ['typescript', ts],
  ['jsx', js.configure({ dialect: 'jsx' })],
  ['tsx', js.configure({ dialect: 'jsx ts' })],
  ['json', json],
  ['py', python],
  ['python', python]
]);

function escapeHtml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

function codeHtml(source: string, language: string): string {
  const parser = codeParsers.get(language.toLowerCase());
  if (!parser || source.length > 16_384) return escapeHtml(source);
  let html = '';
  let offset = 0;
  highlightTree(parser.parse(source), classHighlighter, (from, to, classes) => {
    html += escapeHtml(source.slice(offset, from));
    html += `<span class="${classes}">${escapeHtml(source.slice(from, to))}</span>`;
    offset = to;
  });
  return html + escapeHtml(source.slice(offset));
}

function renderCode({ text: source, lang }: Tokens.Code): CodingCodeBlock {
  const language = lang?.match(/^\S+/u)?.[0] ?? '';
  return { kind: 'code', language, source, html: codeHtml(source, language) };
}

const markdown = new Marked({
  async: false,
  gfm: true,
  breaks: true,
  renderer: {
    html: ({ text }) => escapeHtml(text),
    image: ({ text }) => escapeHtml(text),
    code: token => `<pre><code>${renderCode(token).html}</code></pre>\n`,
    table(token) {
      return `<div class="reply-table">${Renderer.prototype.table.call(this, token).trimEnd()}</div>\n`;
    },
    link({ href, tokens }) {
      const label = this.parser.parseInline(tokens);
      const url = URL.parse(href);
      if (!url || (url.protocol !== 'https:' && url.protocol !== 'http:') || url.username || url.password) return label;
      return `<a href="${escapeHtml(url.href)}" target="_blank" rel="noopener noreferrer" tabindex="0">${label}</a>`;
    }
  }
});

export function renderCodingMarkdown(text: string): MarkdownBlock[] {
  if (text.length > 65_536) return [{ kind: 'html', html: `<pre>${escapeHtml(text)}</pre>` }];
  const blocks: MarkdownBlock[] = [];
  for (const token of markdown.lexer(text)) {
    if (token.type === 'code') {
      blocks.push(renderCode(token as Tokens.Code));
      continue;
    }
    const html = markdown.parser([token]).trimEnd();
    if (html) blocks.push({ kind: 'html', html });
  }
  return blocks;
}
