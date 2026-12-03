import { describe, expect, it } from 'vitest';
import { approversNow, branchBlockers, concludedReviewers } from './approval.js';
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
