/**
 * 三端全栈用例的结果比对（ADMIN-US-225 AC#7）：读 Playwright 的 JSON 报告，按语言分组比较三端项目——中文一组
 * （react、angular、vue）与英文一组（react-en、angular-en、vue-en，只跑带 @bilingual 标签的用例）。同一组里三端执行的用例
 * （文件 › 套件 › 标题）集合必须相同、结果一致，按端跳过的用例与某端独有或缺少的用例都使比对失败；英文一组可以没有用例。
 * 只在已部署目标下运行的项目（`rls`、`otp-*`、`smoke-*`）与 ADMIN-US-226 的验证项目不参与比较。
 *
 * 用法：`node scripts/framework-parity.mjs <report.json> [<report.json> ...]`；有差异时逐条列出并以非零状态退出。
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

/** 参与比对的三端项目（中文一组）。 */
export const frameworks = ['react', 'angular', 'vue'];
/** 英文一组：同一组三端，项目名带 `-en`。 */
export const englishFrameworks = frameworks.map(name => `${name}-en`);
const comparedProjects = new Set([...frameworks, ...englishFrameworks]);

/** 把报告里的套件树展开成「用例键 → 项目 → 结果」。 */
function collect(suites, trail, outcomes, duplicates) {
  for (const suite of suites ?? []) {
    const here = trail.length ? [...trail, suite.title] : [suite.file ?? suite.title];
    for (const spec of suite.specs ?? []) {
      const key = [...here, spec.title].join(' › ');
      const byProject = outcomes.get(key) ?? new Map();
      for (const test of spec.tests ?? []) {
        if (!comparedProjects.has(test.projectName)) continue;
        if (byProject.has(test.projectName)) duplicates.push(`${test.projectName} 重复执行了用例：${key}`);
        byProject.set(test.projectName, test.status);
      }
      outcomes.set(key, byProject);
    }
    collect(suite.suites, here, outcomes, duplicates);
  }
  return outcomes;
}

/**
 * 比较一组三端项目的用例集合与结果。
 * @param {Map<string, Map<string, string>>} outcomes 用例键 → 项目 → 结果
 * @param {string[]} group 这一组的三个项目名
 * @param {boolean} required 这一组必须有用例（中文一组）
 * @returns {string[]}
 */
function compareGroup(outcomes, group, required) {
  const relevant = [...outcomes].filter(([, byProject]) => group.some(name => byProject.has(name)));
  const errors = [];
  if (required)
    for (const name of group)
      if (!relevant.some(([, byProject]) => byProject.has(name))) errors.push(`${name} 没有执行任何用例`);
  for (const [key, byProject] of relevant) {
    for (const name of group) {
      if (!byProject.has(name)) errors.push(`${name} 缺少用例：${key}`);
      else if (byProject.get(name) === 'skipped') errors.push(`${name} 跳过了用例：${key}`);
    }
    const present = group.filter(name => byProject.has(name) && byProject.get(name) !== 'skipped');
    if (present.length === group.length && new Set(present.map(name => byProject.get(name))).size > 1)
      errors.push(`三端结果不一致：${key}（${group.map(name => `${name}: ${byProject.get(name)}`).join('，')}）`);
  }
  return errors;
}

/**
 * 比较三端的用例集合与结果，返回差异（空数组即一致）：中文一组必须有用例，英文一组有用例时同样比对。
 * @param {...{ suites?: object[] }} reports Playwright JSON 报告
 * @returns {string[]}
 */
export function compareFrameworks(...reports) {
  const duplicates = [];
  const outcomes = collect(
    reports.flatMap(report => report.suites ?? []),
    [],
    new Map(),
    duplicates
  );
  const errors = [
    ...duplicates,
    ...compareGroup(outcomes, frameworks, true),
    ...compareGroup(outcomes, englishFrameworks, false)
  ];
  const order = message => (message.endsWith('没有执行任何用例') ? 0 : 1);
  return errors.sort((a, b) => order(a) - order(b));
}

async function main() {
  const files = process.argv.slice(2);
  if (files.length === 0) throw new Error('Usage: node scripts/framework-parity.mjs <report.json> [<report.json> ...]');
  const reports = await Promise.all(files.map(async file => JSON.parse(await readFile(file, 'utf8'))));
  const errors = compareFrameworks(...reports);
  if (errors.length) {
    process.stderr.write(`🔴 三端全栈用例不一致：\n${errors.map(error => `  - ${error}`).join('\n')}\n`);
    process.exitCode = 1;
    return;
  }
  process.stdout.write('✅ 三端全栈用例的文件、标题与结果一致\n');
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) await main();
