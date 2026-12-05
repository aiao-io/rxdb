import {
  absoluteUrl,
  matching,
  plainElements,
  safeStyle,
  sanitizeTree,
  type HtmlPolicy
} from '../../shared/html-sanitizer';

const HTML_START =
  '<!DOCTYPE html>\n<html>\n<head><meta charset="utf-8"><meta name="generator" content="Aiao TextEdit"></head>\n<body style="white-space: pre-wrap; font: 12px Helvetica, Arial, sans-serif">';
const HTML_END = '</body>\n</html>\n';

export const FONTS = ['Helvetica', 'Arial', 'Times New Roman', 'Georgia', 'Menlo', 'Courier New'] as const;
export const FONT_SIZES = [10, 13, 16, 18, 24, 32, 48] as const;

const FORMATTING: HtmlPolicy = {
  elements: {
    ...plainElements('b blockquote br div em i li ol p s span strong u ul'),
    a: { href: absoluteUrl(['http:', 'https:']) },
    font: {
      face: value => FONTS.find(font => font === value) ?? null,
      size: matching(/^[1-7]$/),
      color: matching(/^#[\da-f]{6}$/i)
    }
  },
  attributes: { style: safeStyle, align: matching(/^(left|center|right|justify)$/) }
};

/** 原有 HTML 源码按普通文本打开；富文本由本应用写出的标准 HTML 文档标识。 */
export function richBody(source: string): string | null {
  if (!source.startsWith(HTML_START) || !source.endsWith(HTML_END)) return null;
  return source.slice(HTML_START.length, -HTML_END.length);
}

export function richSource(body: string): string {
  return `${HTML_START}${body}${HTML_END}`;
}

/** 在惰性模板里解析和净化，外部资源不会因粘贴或打开文件而加载。 */
export function cleanRichHtml(document: Document, html: string): string {
  const template = document.createElement('template');
  const root = template.content.ownerDocument.createElement('div');
  template.content.append(root);
  root.innerHTML = html;
  sanitizeTree(root, FORMATTING);
  return root.innerHTML;
}
