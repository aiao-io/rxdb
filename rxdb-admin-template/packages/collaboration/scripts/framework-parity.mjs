/**
 * 三端全栈用例的结果比对（ADMIN-US-225 AC#7）：读 Playwright 的 JSON 报告，只比较 react、angular、vue 三个项目——
 * 三端执行的用例（文件 › 套件 › 标题）集合必须相同、结果一致，按端跳过的用例与某端独有或缺少的用例都使比对失败。
 * 只在已部署目标下运行的项目（`rls`、`otp-*`、`smoke-*`）与 ADMIN-US-226 的验证项目不参与比较。
 *
 * 用法：`node scripts/framework-parity.mjs <report.json>`；有差异时逐条列出并以非零状态退出。
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/** 参与比对的三端项目。 */
export const frameworks = ['react', 'angular', 'vue'];

/** 把报告里的套件树展开成「用例键 → 项目 → 结果」。 */
function collect(suites, trail, outcomes) {
  for (const suite of suites ?? []) {
    const here = trail.length ? [...trail, suite.title] : [suite.file ?? suite.title];
    for (const spec of suite.specs ?? []) {
      const key = [...here, spec.title].join(' › ');
      const byProject = outcomes.get(key) ?? new Map();
      for (const test of spec.tests ?? []) byProject.set(test.projectName, test.status);
      outcomes.set(key, byProject);
    }
    collect(suite.suites, here, outcomes);
  }
  return outcomes;
}

/**
 * 比较三端的用例集合与结果，返回差异（空数组即一致）。
 * @param {{ suites?: object[] }} report Playwright JSON 报告
 * @returns {string[]}
 */
export function compareFrameworks(report) {
  const outcomes = collect(report.suites, [], new Map());
  const relevant = [...outcomes].filter(([, byProject]) => frameworks.some(name => byProject.has(name)));
  const errors = [];
  for (const name of frameworks)
    if (!relevant.some(([, byProject]) => byProject.has(name))) errors.push(`${name} 没有执行任何用例`);
  for (const [key, byProject] of relevant) {
    for (const name of frameworks) {
      if (!byProject.has(name)) errors.push(`${name} 缺少用例：${key}`);
      else if (byProject.get(name) === 'skipped') errors.push(`${name} 跳过了用例：${key}`);
    }
    const present = frameworks.filter(name => byProject.has(name) && byProject.get(name) !== 'skipped');
    if (present.length === frameworks.length && new Set(present.map(name => byProject.get(name))).size > 1)
      errors.push(
        `三端结果不一致：${key}（${frameworks.map(name => `${name}: ${byProject.get(name)}`).join('，')}）`
      );
  }
  const order = message => (message.endsWith('没有执行任何用例') ? 0 : 1);
  return errors.sort((a, b) => order(a) - order(b));
}

async function main() {
  const file = process.argv[2];
  if (!file) throw new Error('Usage: node scripts/framework-parity.mjs <report.json>');
  const errors = compareFrameworks(JSON.parse(await readFile(file, 'utf8')));
  if (errors.length) {
    process.stderr.write(`🔴 三端全栈用例不一致：\n${errors.map(error => `  - ${error}`).join('\n')}\n`);
    process.exitCode = 1;
    return;
  }
  process.stdout.write('✅ 三端全栈用例的文件、标题与结果一致\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) await main();
