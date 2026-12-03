import { I18n } from '@aiao/rxdb-i18n';

import { describe, expect, it } from 'vitest';
import { DESKTOP_CATALOGS_EN, DESKTOP_I18N_NAMESPACE } from '../i18n/desktop-i18n';
import { DESKTOP_MESSAGES_ZH } from '../i18n/messages-zh';

import { describeProblem } from './data-problem';
import type { DataProblem } from './desktop-data';

const problems: readonly DataProblem[] = [
  { kind: 'too-new', found: 9, current: 7 },
  { kind: 'stale', found: 9, current: 7 },
  { kind: 'corrupt', reason: '库的版本与当前构建一致，但结构缺少应有的表或列', missing: ['note', 'reminder.title'] },
  { kind: 'incompatible', from: 5 },
  { kind: 'unavailable', message: 'disk full' }
];

const t = new I18n({
  catalogs: [
    ...DESKTOP_CATALOGS_EN,
    { locale: 'zh', namespace: DESKTOP_I18N_NAMESPACE, messages: DESKTOP_MESSAGES_ZH },
    { locale: 'zh-Hans', namespace: DESKTOP_I18N_NAMESPACE, messages: DESKTOP_MESSAGES_ZH }
  ],
  defaultLocale: 'en',
  deviceLocale: 'en-US',
  namespace: DESKTOP_I18N_NAMESPACE
}).t;

describe('describeProblem：本地数据的阻断界面文字', () => {
  it('每种情形都有标题、说明和恢复建议，且都能刷新', () => {
    for (const problem of problems) {
      const view = describeProblem(problem, t);
      expect(view.title.trim(), problem.kind).not.toBe('');
      expect(view.message.trim(), problem.kind).not.toBe('');
      expect(view.advice.length, problem.kind).toBeGreaterThan(0);
    }
  });

  it('数据没问题的情形（降级保护、另一个标签页升级后）绝不提供抹掉，并说明没有改动数据', () => {
    const tooNew = describeProblem(problems[0], t);
    const stale = describeProblem(problems[1], t);
    expect(tooNew.canErase).toBe(false);
    expect(stale.canErase).toBe(false);
    expect(tooNew.message).toContain('nothing was changed');
    expect(tooNew.message).toContain('9');
    expect(tooNew.message).toContain('7');
    expect(stale.advice.join(' ')).toContain('Reload');
  });

  it('数据确实不可用的情形才提供抹掉，且说清会永久删除什么', () => {
    for (const problem of problems.slice(2)) {
      const view = describeProblem(problem, t);
      expect(view.canErase, problem.kind).toBe(true);
      expect(view.advice.join(' ')).toContain('permanently removes');
    }
  });

  it('卸载保留的工作区提供明确的打开入口且禁止抹掉', () => {
    const view = describeProblem({ kind: 'native-workspace-retained' }, t);
    expect(view).toMatchObject({ canResume: true, canErase: false });
    expect(view.title).toMatch(/retained workspace/i);
  });

  it('安装版工作区不可用时说明磁盘恢复步骤，不提浏览器或抹除', () => {
    const view = describeProblem({ kind: 'native-unavailable', message: 'Permission denied' }, t);
    expect(view.canErase).toBe(false);
    expect(view.message).toContain('Permission denied');
    expect(view.message).toContain('installed workspace');
    expect(view.advice.join(' ')).toContain('folder permissions');
    expect(view.advice.join(' ')).not.toMatch(/browser|erase/i);
  });

  it('安装版迁移失败时展示版本、错误和旧版打开入口，不提供抹除', () => {
    const view = describeProblem(
      { kind: 'native-upgrade-failed', from: 2026111301, current: 2026120101, message: 'disk full' },
      t
    );
    expect(view.canErase).toBe(false);
    expect(view.message).toContain('2026111301');
    expect(view.message).toContain('2026120101');
    expect(view.details).toEqual(['disk full']);
    expect(view.advice.join(' ')).toContain('previous compatible version');
  });

  it('损坏时列出缺的表或列，并说明没有静默修补', () => {
    const view = describeProblem(problems[2], t);
    expect(view.details).toEqual(['note', 'reminder.title']);
    expect(view.message).toContain('did not repair or erase anything');
  });

  it('没有迁移路径时报出库里的版本；存储不可用时带出原因', () => {
    expect(describeProblem(problems[3], t).message).toContain('5');
    expect(describeProblem(problems[4], t).message).toContain('disk full');
  });

  it('存储不可用时提示隐私浏览窗口：Safari 与 Firefox 的隐私窗口没有可用的本地存储，要换普通窗口（ADESK-US-005 的「不支持」档）', () => {
    const advice = describeProblem(problems[4], t).advice.join(' ');
    expect(advice).toContain('private');
    expect(advice).toContain('normal window');
  });
});
