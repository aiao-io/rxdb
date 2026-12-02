import { describe, expect, it } from 'vitest';
import { lineageOf, onTrunk, pathOf, type LinkRow } from './derive.js';

const row = (
  id: string,
  parent: string | null,
  kind: LinkRow['kind'] = 'normal',
  candidate: string | null = null
): LinkRow => ({
  id,
  parent_id: parent,
  kind,
  candidate_id: candidate
});

describe('任务提交的血缘还原', () => {
  it('沿第一父走到最近的共享分支提交，它是锚点、不计入血缘', () => {
    const rows = [row('t2', 't1'), row('t1', 'm1'), row('m1', 'root', 'merge', 'k1'), row('root', null, 'baseline')];
    expect(lineageOf(rows, 't2')).toEqual({
      links: [
        { id: 't2', parent: 't1', kind: 'normal', candidateId: null },
        { id: 't1', parent: 'm1', kind: 'normal', candidateId: null }
      ],
      anchor: { id: 'm1', parent: 'root', kind: 'merge', candidateId: 'k1' }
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
      expect.objectContaining({ code: 'ancestry', message: '版本图不能包含环' })
    );
    expect(() => lineageOf([row('a', null)], 'missing')).toThrow(expect.objectContaining({ code: 'not_found' }));
  });
});

describe('压缩合并版本是主干上的版本（ADMIN-US-275）', () => {
  it('种类不是 normal，或带合并预览标识，才是主干上的版本；不带合并预览标识的 normal 是分支上的版本', () => {
    expect(onTrunk({ kind: 'normal' })).toBe(false);
    expect(onTrunk({ kind: 'normal', candidateId: null })).toBe(false);
    expect(onTrunk({ kind: 'normal', candidateId: 'k1' })).toBe(true);
    expect(onTrunk({ kind: 'merge', candidateId: 'k1' })).toBe(true);
    expect(onTrunk({ kind: 'baseline', candidateId: null })).toBe(true);
  });
  it('分支血缘截断在压缩合并版本上：它是锚点，不再穿过它往主干的更早版本走', () => {
    // 主干：root ← m1（升级前的双父合并版本）← s2 ← s3（压缩合并版本，单父、带合并预览）；分支从 s3 起步
    const rows = [
      row('t2', 't1'),
      row('t1', 's3'),
      row('s3', 's2', 'normal', 'k3'),
      row('s2', 'm1', 'normal', 'k2'),
      row('m1', 'root', 'merge', 'k1'),
      row('root', null, 'baseline')
    ];
    expect(lineageOf(rows, 't2')).toEqual({
      links: [
        { id: 't2', parent: 't1', kind: 'normal', candidateId: null },
        { id: 't1', parent: 's3', kind: 'normal', candidateId: null }
      ],
      anchor: { id: 's3', parent: 's2', kind: 'normal', candidateId: 'k3' }
    });
    // 读取函数按同一判定截断，只交回到锚点为止的行：没有更早的主干版本也能还原
    expect(lineageOf(rows.slice(0, 3), 't2').anchor.id).toBe('s3');
  });
  it('分支起点就是压缩合并版本、分支上没有版本时，血缘为空，锚点是它自己', () => {
    expect(lineageOf([row('s1', 'root', 'normal', 'k1')], 's1')).toEqual({
      links: [],
      anchor: { id: 's1', parent: 'root', kind: 'normal', candidateId: 'k1' }
    });
  });
  it('路径的节点带出合并预览标识，主干上新旧两种合并版本连在一起照常走通', () => {
    const rows = [row('s2', 'm1', 'normal', 'k2'), row('m1', 'root', 'merge', 'k1'), row('root', null, 'baseline')];
    expect(pathOf(rows, 's2', 'root')).toEqual({
      links: [
        { id: 's2', parent: 'm1', kind: 'normal', candidateId: 'k2' },
        { id: 'm1', parent: 'root', kind: 'merge', candidateId: 'k1' }
      ],
      reached: true
    });
  });
});
