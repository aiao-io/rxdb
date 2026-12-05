import { describe, expect, it } from 'vitest';
// @ts-expect-error 纯 JS 的 Node 脚本，没有类型声明
import { compareFrameworks } from '../scripts/framework-parity.mjs';

type Status = 'expected' | 'unexpected' | 'flaky' | 'skipped';
/** 一份 Playwright JSON 报告：`cases` 是 [文件, 用例标题, 项目, 结果]。 */
function report(cases: [string, string, string, Status][]) {
  const files = new Map<string, Map<string, { projectName: string; status: Status }[]>>();
  for (const [file, title, projectName, status] of cases) {
    const specs = files.get(file) ?? new Map();
    specs.set(title, [...(specs.get(title) ?? []), { projectName, status }]);
    files.set(file, specs);
  }
  return {
    suites: [...files].map(([file, specs]) => ({
      title: file,
      file,
      specs: [],
      // describe 块：用例在嵌套的套件里
      suites: [
        {
          title: '外壳',
          file,
          specs: [...specs].map(([title, tests]) => ({ title, file, tests })),
          suites: []
        }
      ]
    }))
  };
}
const all = (file: string, title: string, status: Status = 'expected') =>
  (['react', 'angular', 'vue'] as const).map(
    project => [file, title, project, status] as [string, string, string, Status]
  );

describe('三端全栈用例的结果比对（ADMIN-US-225 AC#7）', () => {
  it('三端执行同一组用例文件与标题、结果一致时通过；只在已部署目标下的项目不参与比较', () => {
    const errors = compareFrameworks(
      report([
        ...all('shell/a.spec.ts', '甲'),
        ...all('shell/b.spec.ts', '乙', 'unexpected'),
        ['deployed-rls.spec.ts', 'RLS', 'rls', 'expected'],
        ['deployed-otp.spec.ts', 'OTP', 'otp-react', 'expected']
      ])
    );
    expect(errors).toEqual([]);
  });

  it('某端缺一条用例或独有一条用例时失败，并写明是哪一端、哪个文件与标题', () => {
    const errors = compareFrameworks(
      report([
        ...all('shell/a.spec.ts', '甲'),
        ['shell/b.spec.ts', '乙', 'react', 'expected'],
        ['shell/b.spec.ts', '乙', 'vue', 'expected']
      ])
    );
    expect(errors).toEqual(['angular 缺少用例：shell/b.spec.ts › 外壳 › 乙']);
  });

  it('按端跳过的用例使比对失败', () => {
    const errors = compareFrameworks(
      report([...all('shell/a.spec.ts', '甲').slice(0, 2), ['shell/a.spec.ts', '甲', 'vue', 'skipped']])
    );
    expect(errors).toEqual(['vue 跳过了用例：shell/a.spec.ts › 外壳 › 甲']);
  });

  it('三端结果不一致时失败', () => {
    const errors = compareFrameworks(
      report([...all('shell/a.spec.ts', '甲').slice(0, 2), ['shell/a.spec.ts', '甲', 'vue', 'unexpected']])
    );
    expect(errors).toEqual([
      '三端结果不一致：shell/a.spec.ts › 外壳 › 甲（react: expected，angular: expected，vue: unexpected）'
    ]);
  });

  it('某一端一条用例都没有执行时失败', () => {
    const errors = compareFrameworks(report([['shell/a.spec.ts', '甲', 'react', 'expected']]));
    expect(errors).toEqual([
      'angular 没有执行任何用例',
      'vue 没有执行任何用例',
      'angular 缺少用例：shell/a.spec.ts › 外壳 › 甲',
      'vue 缺少用例：shell/a.spec.ts › 外壳 › 甲'
    ]);
  });
});

describe('分片报告', () => {
  it('合并多个报告后仍比对三端用例', () => {
    const react = report([['shell/a.spec.ts', '甲', 'react', 'expected']]);
    const angular = report([['shell/a.spec.ts', '甲', 'angular', 'expected']]);
    const vue = report([['shell/a.spec.ts', '甲', 'vue', 'expected']]);
    expect(compareFrameworks(react, angular, vue)).toEqual([]);
  });

  it('同一端同一用例落进多个分片时失败', () => {
    const shard = report(all('shell/a.spec.ts', '甲'));
    expect(compareFrameworks(shard, shard)).toContain('react 重复执行了用例：shell/a.spec.ts › 外壳 › 甲');
  });
});
