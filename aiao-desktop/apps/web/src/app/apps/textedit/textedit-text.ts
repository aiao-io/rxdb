const ESCAPES: Readonly<Record<string, string>> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
};

const escapeHtml = (text: string): string => text.replace(/[&<>"']/g, char => ESCAPES[char]);

/** 转义后把裸网址变成可点的链接（`data-openext` 交给窗口统一用真实浏览器打开），和 TextEdit 一样。 */
export function autolink(text: string): string {
  return escapeHtml(text).replace(
    /https?:\/\/[^\s<]+[^\s<.,)]/g,
    url => `<a href="${url}" data-openext="${url}">${url}</a>`
  );
}

/** 在当前文档中查找字面文本，匹配可以跨越同一行的格式片段。 */
export function findInEditor(
  editor: HTMLElement,
  query: string,
  selection: Range | null,
  backwards: boolean
): Range | null {
  if (!query) return null;
  const document = editor.ownerDocument;
  const walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) nodes.push(node as Text);
  const literal = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const text = nodes.map(node => node.data).join('');
  const matches = Array.from(text.matchAll(new RegExp(literal, 'giu')));
  if (!matches.length) return null;
  const prefix = document.createRange();
  prefix.selectNodeContents(editor);
  if (selection && editor.contains(selection.commonAncestorContainer)) {
    if (backwards) prefix.setEnd(selection.startContainer, selection.startOffset);
    else prefix.setEnd(selection.endContainer, selection.endOffset);
  } else prefix.collapse(!backwards);
  const offset = prefix.toString().length;
  const match =
    backwards ?
      (matches.findLast(({ index }) => index < offset) ?? matches.at(-1)!)
    : (matches.find(({ index }) => index >= offset) ?? matches[0]);
  const range = document.createRange();
  const [start, startOffset] = positionAt(nodes, match.index);
  const [end, endOffset] = positionAt(nodes, match.index + match[0].length);
  range.setStart(start, startOffset);
  range.setEnd(end, endOffset);
  return range;
}

function positionAt(nodes: readonly Text[], index: number): [Text, number] {
  for (const node of nodes) {
    if (index <= node.length) return [node, index];
    index -= node.length;
  }
  throw new RangeError('Invalid text selection');
}
