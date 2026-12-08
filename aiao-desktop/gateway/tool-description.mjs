import { worktreeTools } from './coding-worktree.mjs';
import { checkTool } from './workspace-check.mjs';
import { fileTool } from './workspace-file.mjs';

/** 历史和实时工具卡采用相同的可见文本，不展示原始工具载荷。 */
export function toolDescription(block) {
  if (block.type === 'tool_use' && block.name === 'AskUserQuestion') {
    const questions = block.input?.questions;
    return Array.isArray(questions) ?
        questions
          .map(q => q?.question)
          .filter(q => typeof q === 'string')
          .join('\n')
      : '';
  }
  if (block.type === 'tool_use' && block.name === checkTool) return `node --check ${block.input?.name ?? ''}`;
  if (block.type === 'tool_use' && [fileTool, ...worktreeTools].includes(block.name))
    return String(block.input?.name ?? '');
  if (block.type !== 'tool_result') return '';
  if (typeof block.content === 'string') return block.content;
  return Array.isArray(block.content) ?
      block.content
        .filter(item => item?.type === 'text')
        .map(item => item.text)
        .join('\n')
    : '';
}

export function summaryOf(text) {
  const limit = 512;
  if (text.length <= limit) return text;
  const characters = Array.from(text.slice(0, 2 * limit + 1));
  return characters.length > limit ? characters.slice(0, limit - 1).join('') + '…' : text;
}
