import { describe, expect, it } from 'vitest';
import {
  approversNow,
  branchBlockers,
  concludedReviewers,
  lineageBlockers,
  lineageLimit,
  lineageOf,
  lineageTooLong
} from './approval.js';
import type { Member, Permission, Policy, PullRequest, Review, Stage } from './model.js';

/**
 * 通知收件人的纯规则（ADMIN-US-262 步骤三，契约 C05、C07）：送审当下能批准的成员（被请求审核）与在这条变更请求上给过结论的
 * 审核者（有新版本）。资格与批准的有效性同一份规则（`approval.ts`）。
 */
const member = (id: string, permissions: Permission[], active = true): Member => ({
  id,
  email: `${id}@example.test`,
  permissions,
  generation: 1,
  active
});
const members: Record<string, Member> = {
  jia: member('jia', ['read', 'edit', 'comment']),
  yi: member('yi', ['read', 'comment', 'review']),
  geng: member('geng', ['read', 'comment', 'review']),
  bing: member('bing', ['read', 'edit', 'comment', 'review', 'merge']),
  gone: member('gone', ['read', 'comment', 'review'], false),
  viewer: member('viewer', ['read'])
};
const pr: PullRequest = {
  id: 'cr',
  taskId: 'jia',
  authorId: 'jia',
  title: '调价',
  description: '',
  target: 'shared',
  status: 'review',
  revision: 0,
  candidateId: 'cand',
  subscribers: ['jia']
};
const stage = (id: string, reviewers: string[] = [], after: string[] = []): Stage => ({
  id,
  name: id,
  minimum: 1,
  reviewers,
  after
});
const policy = (...stages: Stage[]): Policy => ({ version: 1, stages });
const review = (
  reviewerId: string,
  decision: Review['decision'],
  revision = 1,
  extra: Partial<Review> = {}
): Review => ({
  id: `${reviewerId}-${revision}`,
  prId: 'cr',
  reviewerId,
  source: 's',
  candidateId: 'cand',
  stageId: 'review',
  decision,
  generation: 1,
  revision,
  reason: '',
  at: revision,
  ...extra
});

describe('此刻能批准的成员：被请求审核的收件人（ADMIN-US-262 步骤三）', () => {
  it('需要审核（一个不指定审核人的阶段）：有效、持有审核权、不是变更请求作者的成员都能批准；停用的、只读的与作者不在其中', () => {
    expect(approversNow(policy(stage('review')), members, [], pr, { id: 'cand' })).toEqual(['yi', 'geng', 'bing']);
  });

  it('多级审批：只在没有前置（或前置已完成）的阶段合格的成员能批准，只在后续阶段合格的不在其中；阶段指定了审核人时只认名单', () => {
    const staged = policy(stage('first', ['yi']), stage('second', ['geng'], ['first']));
    expect(approversNow(staged, members, [], pr, { id: 'cand' })).toEqual(['yi']);
    // 前置阶段已由乙的有效批准完成：后续阶段的庚此刻也能批准
    expect(
      approversNow(staged, members, [review('yi', 'approve', 1, { stageId: 'first' })], pr, { id: 'cand' })
    ).toEqual(['yi', 'geng']);
    // 批准针对的是旧预览：前置不算完成
    expect(
      approversNow(staged, members, [review('yi', 'approve', 1, { stageId: 'first', candidateId: 'old' })], pr, {
        id: 'cand'
      })
    ).toEqual(['yi']);
  });

  it('无需审核（零个审批阶段）时不需要批准，没有被请求审核的收件人', () => {
    expect(approversNow(policy(), members, [], pr, { id: 'cand' })).toEqual([]);
  });
});

describe('给过结论的审核者：有新版本的收件人（ADMIN-US-262 步骤三）', () => {
  it('在这条变更请求上批准或退回修改过、此刻仍能审核的成员各算一次；撤销别人的阻塞意见不是本人的结论；别的变更请求上的不算', () => {
    const reviews = [
      review('yi', 'approve'),
      review('geng', 'request_changes'),
      review('geng', 'approve', 2),
      review('bing', 'dismiss', 1, { dismissedReviewerId: 'geng' }),
      review('gone', 'approve'),
      review('xin', 'approve', 1, { prId: 'other' })
    ];
    const withXin = { ...members, xin: member('xin', ['read', 'comment', 'review']) };
    expect(concludedReviewers(withXin, reviews, 'cr')).toEqual(['yi', 'geng']);
  });
});

describe('按分支判定的拦截项：退回修改与必须处理的讨论按分支延续（ADMIN-US-262 步骤五，AC#13，契约 C12）', () => {
  /** 甲的分支上：已撤回的 A 与审核中的 B；另有一条已合并的旧变更请求（升级前的数据才会这样）。 */
  const branch: Pick<PullRequest, 'id' | 'status'>[] = [
    { id: 'a', status: 'closed' },
    { id: 'b', status: 'review' },
    { id: 'old', status: 'merged' }
  ];
  /** 记在变更请求 `prId` 上的一条审核记录。 */
  const on = (prId: string, reviewerId: string, decision: Review['decision'], extra: Partial<Review> = {}) =>
    review(reviewerId, decision, 1, { id: `${prId}-${reviewerId}-${decision}`, prId, ...extra });
  /** 讨论线程：缺省是未解决的必须处理讨论。 */
  const thread = (id: string, prId: string, required = true, resolved = false) => ({ id, prId, required, resolved });

  it('撤回不清除退回修改：乙在 A 上退回修改、之后没有再下结论，按分支仍拦着，记在 A 上', () => {
    const requested = on('a', 'yi', 'request_changes');
    expect(branchBlockers(members, branch, [requested], [])).toEqual({ reviews: [requested], threads: [] });
  });

  it('每名审核者取在这条分支所有变更请求上的最近一次结论：之后在 B 上批准即解除；先批准、后在 B 上退回修改的仍拦着，记在 B 上', () => {
    expect(
      branchBlockers(members, branch, [on('a', 'yi', 'request_changes'), on('b', 'yi', 'approve')], []).reviews
    ).toEqual([]);
    const later = on('b', 'geng', 'request_changes');
    expect(branchBlockers(members, branch, [on('a', 'geng', 'approve'), later], []).reviews).toEqual([later]);
    // 两人各自计：乙在 B 上批准只解除他自己的
    const geng = on('a', 'geng', 'request_changes');
    expect(
      branchBlockers(members, branch, [on('a', 'yi', 'request_changes'), geng, on('b', 'yi', 'approve')], []).reviews
    ).toEqual([geng]);
  });

  it('针对他的撤销解除，不论记在哪一条上；撤销别人的不算', () => {
    const requested = on('a', 'yi', 'request_changes');
    const dismissed = on('a', 'bing', 'dismiss', { dismissedReviewerId: 'yi' });
    expect(branchBlockers(members, branch, [requested, dismissed], []).reviews).toEqual([]);
    const elsewhere = on('b', 'bing', 'dismiss', { dismissedReviewerId: 'yi' });
    expect(branchBlockers(members, branch, [requested, elsewhere], []).reviews).toEqual([]);
    const other = on('a', 'bing', 'dismiss', { dismissedReviewerId: 'geng' });
    expect(branchBlockers(members, branch, [requested, other], []).reviews).toEqual([requested]);
  });

  it('失去审核权的审核者的退回修改照旧失效（同变更请求内的口径）：已停用的、没有审核权的都不拦', () => {
    const reviews = [on('a', 'gone', 'request_changes'), on('a', 'viewer', 'request_changes')];
    expect(branchBlockers(members, branch, reviews, []).reviews).toEqual([]);
  });

  it('已合并的变更请求不参与，不在这条分支上的变更请求也不算：它们上面的退回修改不拦，批准与撤销也不解除', () => {
    const requested = on('a', 'yi', 'request_changes');
    const reviews = [
      on('old', 'geng', 'request_changes'),
      on('other', 'bing', 'request_changes'),
      requested,
      on('old', 'yi', 'approve'),
      on('other', 'admin', 'dismiss', { dismissedReviewerId: 'yi' })
    ];
    expect(branchBlockers(members, branch, reviews, []).reviews).toEqual([requested]);
  });

  it('必须处理的讨论按线程计、未解决即有效：已撤回的 A 上未解决的那条拦着；已解决的、不是必须处理的、已合并的与别的分支上的不拦', () => {
    const open = thread('t-a', 'a');
    const threads = [
      open,
      thread('t-b', 'b', true, true),
      thread('t-note', 'b', false),
      thread('t-old', 'old'),
      thread('t-other', 'other')
    ];
    expect(branchBlockers(members, branch, [], threads)).toEqual({ reviews: [], threads: [open] });
  });
});

describe('另存为新分支沿来源链延续拦截项（ADMIN-US-262 AC#14，契约 C12 同日第二次拍板）', () => {
  /** 记在变更请求 `prId` 上的一条审核记录。 */
  const on = (prId: string, reviewerId: string, decision: Review['decision'], extra: Partial<Review> = {}) =>
    review(reviewerId, decision, 1, { id: `${prId}-${reviewerId}-${decision}`, prId, ...extra });
  /** 「调价」上审核中的 A；从它另存出的「调价二」上的 C；从「调价二」再另存出的「调价三」上还没有变更请求。 */
  const tiaojia: Pick<PullRequest, 'id' | 'status'>[] = [{ id: 'a', status: 'review' }];
  const copy: Pick<PullRequest, 'id' | 'status'>[] = [{ id: 'c', status: 'review' }];

  it('来源链沿 originTaskId 从近到远：这条分支本身在最前；没有来源的分支只有自己；成环时每条只走一次', () => {
    const tasks = {
      tiaojia: { id: 'tiaojia', originTaskId: null, succeededFrom: null },
      copy: { id: 'copy', originTaskId: 'tiaojia', succeededFrom: null },
      third: { id: 'third', originTaskId: 'copy', succeededFrom: null },
      loop: { id: 'loop', originTaskId: 'back', succeededFrom: null },
      back: { id: 'back', originTaskId: 'loop', succeededFrom: null }
    };
    expect(lineageOf(tasks, 'third')).toEqual(['third', 'copy', 'tiaojia']);
    expect(lineageOf(tasks, 'tiaojia')).toEqual(['tiaojia']);
    expect(lineageOf(tasks, 'loop')).toEqual(['loop', 'back']);
    // 来源分支的记录不在手边时写到它为止（它的来源无从得知）
    expect(lineageOf({ copy: { id: 'copy', originTaskId: 'gone', succeededFrom: null } }, 'copy')).toEqual([
      'copy',
      'gone'
    ]);
  });

  it('接替分支沿 succeeded_from 继承来源分支上仍生效的退回修改（ADMIN-US-256，默认做法，待产品确认）：来源链同样走到被接替的分支，另存与接替可以交替', () => {
    const tasks = {
      tiaojia: { id: 'tiaojia', originTaskId: null, succeededFrom: null },
      next: { id: 'next', originTaskId: null, succeededFrom: 'tiaojia' },
      copy: { id: 'copy', originTaskId: 'next', succeededFrom: null },
      last: { id: 'last', originTaskId: null, succeededFrom: 'copy' }
    };
    expect(lineageOf(tasks, 'next')).toEqual(['next', 'tiaojia']);
    expect(lineageOf(tasks, 'last')).toEqual(['last', 'copy', 'next', 'tiaojia']);
    // 撤回之后更新分支：接替分支名下还没有变更请求，被接替分支上已关闭的 A 里乙的退回修改照样拦着
    const withdrawn = tiaojia.map(pr => ({ ...pr, status: 'closed' as const }));
    const requested = on('a', 'yi', 'request_changes');
    expect(lineageBlockers(members, [[], withdrawn], [requested], [])).toEqual({ reviews: [requested], threads: [] });
  });

  it('来源链深度上限 100 层（RV-01a239c809df74599b501219fa5b274d）：最多追溯到第 101 条来源分支，多出的那一条只说明超过了上限；正好 100 层不算超过', () => {
    expect(lineageLimit).toBe(100);
    /** `level-0` 没有来源，`level-i` 另存自 `level-(i-1)`，一直到 `level-150`。 */
    const tasks = Object.fromEntries(
      Array.from({ length: 151 }, (_, level) => [
        `level-${level}`,
        { id: `level-${level}`, originTaskId: level ? `level-${level - 1}` : null, succeededFrom: null }
      ])
    );
    const deep = lineageOf(tasks, 'level-150');
    expect(deep).toHaveLength(102);
    expect(deep.at(-1)).toBe('level-49');
    expect(lineageTooLong(deep)).toBe(true);
    const full = lineageOf(tasks, 'level-100');
    expect(full).toHaveLength(101);
    expect(full.at(-1)).toBe('level-0');
    expect(lineageTooLong(full)).toBe(false);
    // 只读到第 100 层（第 101 层不在手边）时同样看得出超过了上限
    const partial = Object.fromEntries(Object.entries(tasks).filter(([id]) => id !== 'level-0'));
    expect(lineageTooLong(lineageOf(partial, 'level-101'))).toBe(true);
    expect(lineageTooLong(lineageOf(tasks, 'level-101'))).toBe(true);
  });

  it('来源链上各条分支分别判定、取并集：另存出的新分支带着原分支 A 上乙的退回修改与必须处理的讨论；隔两层另存同样带着', () => {
    const requested = on('a', 'yi', 'request_changes');
    const open = { id: 't-a', prId: 'a', required: true, resolved: false };
    expect(lineageBlockers(members, [copy, tiaojia], [requested], [open])).toEqual({
      reviews: [requested],
      threads: [open]
    });
    expect(lineageBlockers(members, [[], copy, tiaojia], [requested], [open])).toEqual({
      reviews: [requested],
      threads: [open]
    });
  });

  it('解除仍在原来那条分支的变更请求上进行：乙在新分支的 C 上批准不解除他在 A 上的退回修改；在 A 上批准、或针对他的撤销记在 A 上，才解除', () => {
    const requested = on('a', 'yi', 'request_changes');
    expect(lineageBlockers(members, [copy, tiaojia], [requested, on('c', 'yi', 'approve')], []).reviews).toEqual([
      requested
    ]);
    expect(lineageBlockers(members, [copy, tiaojia], [requested, on('a', 'yi', 'approve')], []).reviews).toEqual([]);
    const dismissed = on('a', 'bing', 'dismiss', { dismissedReviewerId: 'yi' });
    expect(lineageBlockers(members, [copy, tiaojia], [requested, dismissed], []).reviews).toEqual([]);
    // 新分支自己的退回修改照旧按它自己的变更请求判定，两条分支上的各列一项
    const own = on('c', 'yi', 'request_changes', { id: 'c-yi-again' });
    expect(lineageBlockers(members, [copy, tiaojia], [requested, own], []).reviews).toEqual([own, requested]);
  });

  it('来源链上已合并的分支不参与：原分支已合并（终态）时它上面已关闭的那几条不再拦新分支；这条分支自己照旧按变更请求判定，已合并的那一条不参与、其余几条仍拦（AC#13）', () => {
    const merged = [
      ...tiaojia.map(pr => ({ ...pr, status: 'closed' as const })),
      { id: 'm', status: 'merged' as const }
    ];
    const requested = on('a', 'yi', 'request_changes');
    expect(lineageBlockers(members, [copy, merged], [requested], [])).toEqual({ reviews: [], threads: [] });
    expect(lineageBlockers(members, [merged], [requested], [])).toEqual({ reviews: [requested], threads: [] });
    expect(lineageBlockers(members, [merged], [on('m', 'yi', 'request_changes')], [])).toEqual({
      reviews: [],
      threads: []
    });
  });
});
