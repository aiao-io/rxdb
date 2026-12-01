import { describe, expect, it } from 'vitest';
import { glossary, retiredTermsEn, retiredTermsZh } from './glossary.js';

describe('术语表与停用说法判定（ADMIN-US-228）', () => {
  it('每个概念只有一个中文词和一个英文词', () => {
    const zh = glossary.map(term => term.zh);
    const en = glossary.map(term => term.en.toLowerCase());
    expect(new Set(zh).size).toBe(zh.length);
    expect(new Set(en).size).toBe(en.length);
  });

  it('中文：停用说法报出位置；落在允许搭配里的不算', () => {
    expect(retiredTermsZh('新建任务').map(hit => hit.retired)).toEqual(['任务']);
    expect(retiredTermsZh('团队空间与团队分支')).toEqual([]);
    expect(retiredTermsZh('打开同步中心，同步中，未同步')).toEqual([]);
    expect(
      retiredTermsZh('同步与团队')
        .map(hit => hit.retired)
        .sort()
    ).toEqual(['同步', '团队']);
    expect(
      retiredTermsZh('批准当前候选，合并到共享数据')
        .map(hit => hit.retired)
        .sort()
    ).toEqual(['候选', '共享数据', '合并到共享数据']);
  });

  it('英文：按词边界、不区分大小写；复数也算；允许搭配不算', () => {
    expect(retiredTermsEn('Create a task').map(hit => hit.retired)).toEqual(['task']);
    expect(
      retiredTermsEn('Tasks and PRs')
        .map(hit => hit.retired)
        .sort()
    ).toEqual(['PR', 'task']);
    expect(retiredTermsEn('Open the sync center while syncing')).toEqual([]);
    expect(retiredTermsEn('Multitasking')).toEqual([]);
    expect(retiredTermsEn('Team space and team branch')).toEqual([]);
  });
});
