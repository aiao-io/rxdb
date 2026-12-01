import { describe, expect, it } from 'vitest';
import { lineageOf, type LinkRow } from './derive.js';

const row = (id: string, parent: string | null, kind: LinkRow['kind'] = 'normal'): LinkRow => ({
  id,
  parent_id: parent,
  kind
});

describe('任务提交的血缘还原', () => {
  it('沿第一父走到最近的共享分支提交，它是锚点、不计入血缘', () => {
    const rows = [row('t2', 't1'), row('t1', 'm1'), row('m1', 'root', 'merge'), row('root', null, 'baseline')];
    expect(lineageOf(rows, 't2')).toEqual({
      links: [
        { id: 't2', parent: 't1', kind: 'normal' },
        { id: 't1', parent: 'm1', kind: 'normal' }
      ],
      anchor: { id: 'm1', parent: 'root', kind: 'merge' }
    });
  });
  it('缺了父提交的行、或走到头也没有共享提交，都报找不到可信共同起点，而不是误报成环', () => {
    for (const rows of [[row('t2', 't1')], [row('t2', 't1'), row('t1', null)]])
      expect(() => lineageOf(rows, 't2'), JSON.stringify(rows)).toThrow(
        expect.objectContaining({ code: 'ancestry', message: '找不到可信共同起点' })
      );
  });
  it('真正的环才报提交图不能包含环；要还原的提交本身不存在报 not_found', () => {
    expect(() => lineageOf([row('a', 'b'), row('b', 'a')], 'a')).toThrow(
      expect.objectContaining({ code: 'ancestry', message: '提交图不能包含环' })
    );
    expect(() => lineageOf([row('a', null)], 'missing')).toThrow(expect.objectContaining({ code: 'not_found' }));
  });
});
