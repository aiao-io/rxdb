import { Marked } from 'marked';

function escapeHtml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

const markdown = new Marked({
  async: false,
  gfm: true,
  breaks: true,
  renderer: {
    html: ({ text }) => escapeHtml(text),
    image: ({ text }) => escapeHtml(text),
    link({ href, tokens }) {
      const label = this.parser.parseInline(tokens);
      const url = URL.parse(href);
      if (!url || (url.protocol !== 'https:' && url.protocol !== 'http:') || url.username || url.password) return label;
      return `<a href="${escapeHtml(url.href)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
    }
  }
});

export function renderCodingMarkdown(text: string): string {
  if (text.length > 65_536) return `<pre>${escapeHtml(text)}</pre>`;
  return markdown.parse(text, { async: false }).trimEnd();
}
