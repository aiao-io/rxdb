import {
  absoluteUrl,
  anyValue,
  classTokens,
  matching,
  plainElements,
  safeStyle,
  sanitizeHtml,
  sanitizeTree,
  type AttributeRule,
  type HtmlPolicy
} from '../../shared/html-sanitizer';

/** 编辑区自己用到的类名：待办行、已完成、日期行。 */
const NOTE_CLASSES = ['todo', 'done', 'date'] as const;

const HTTPS_IMAGE = absoluteUrl(['https:']);
const DATA_IMAGE = /^data:([^;]+);base64,[A-Za-z0-9+/=]+$/i;
const RASTER_IMAGE = /^image\/(?:png|jpeg|gif|webp|avif)$/i;

export const isNoteImage = (mime: string): boolean => RASTER_IMAGE.test(mime);

/** 图片只收 https 地址与光栅图的 base64 `data:`（粘贴截图就是这种）；相对地址会向桌面自己的源发请求，SVG 能带脚本。 */
const imageSource: AttributeRule = value =>
  HTTPS_IMAGE(value) ?? (isNoteImage(DATA_IMAGE.exec(value)?.[1] ?? '') ? value : null);

const size = matching(/^\d{1,4}$/);
const spanCount = matching(/^\d{1,3}$/);
const cell = {
  colspan: spanCount,
  rowspan: spanCount,
  colwidth: matching(/^\d{1,4}(?:,\d{1,4}){0,99}$/),
  align: matching(/^(left|center|right|justify)$/)
};

/**
 * 笔记正文的白名单，包含旧版格式、Tiptap 的待办和表格属性、链接、光栅图与安全的行内样式。
 */
export const NOTE_POLICY: HtmlPolicy = {
  elements: {
    ...plainElements(
      'h1 h2 h3 h4 h5 h6 p div span br hr b strong i em u s strike del ins sub sup small mark code pre blockquote ' +
        'table thead tbody tfoot tr caption'
    ),
    i: { contenteditable: matching(/^false$/) },
    ul: { 'data-type': matching(/^taskList$/) },
    ol: { start: matching(/^-?\d{1,6}$/), type: matching(/^[1aAiI]$/) },
    li: { 'data-type': matching(/^taskItem$/), 'data-checked': matching(/^(true|false)$/) },
    a: { href: absoluteUrl(['http:', 'https:', 'mailto:', 'tel:']) },
    img: { src: imageSource, alt: anyValue, width: size, height: size },
    td: cell,
    th: cell
  },
  attributes: { class: classTokens(NOTE_CLASSES), style: safeStyle }
};

/** 写入本地库的正文使用同一份白名单。 */
export function sanitizeNoteBody(body: string): string {
  return sanitizeHtml(body, NOTE_POLICY);
}

/** 旧版独立待办行在装入编辑器时合成任务列表。 */
export function noteEditorHtml(html: string): string {
  const { body } = new DOMParser().parseFromString(html, 'text/html');
  sanitizeTree(body, NOTE_POLICY);
  for (const date of body.querySelectorAll('div.date')) {
    const paragraph = body.ownerDocument.createElement('p');
    for (const { name, value } of date.attributes) paragraph.setAttribute(name, value);
    while (date.firstChild) paragraph.append(date.firstChild);
    date.replaceWith(paragraph);
  }
  for (const row of body.querySelectorAll('div.todo')) convertTask(row);
  return body.innerHTML;
}

function convertTask(row: Element): void {
  const doc = row.ownerDocument;
  const item = doc.createElement('li');
  item.dataset['type'] = 'taskItem';
  item.dataset['checked'] = String(row.classList.contains('done'));
  row.querySelector(':scope > i[contenteditable="false"]')?.remove();
  while (row.firstChild) item.append(row.firstChild);

  let previous = row.previousSibling;
  while (previous?.nodeType === Node.TEXT_NODE && !previous.textContent?.trim()) previous = previous.previousSibling;
  if (previous instanceof Element && previous.matches('ul[data-type="taskList"]')) {
    previous.append(item);
    row.remove();
    return;
  }
  const list = doc.createElement('ul');
  list.dataset['type'] = 'taskList';
  list.append(item);
  row.replaceWith(list);
}
