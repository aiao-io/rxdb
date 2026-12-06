import { compareKeys, failedChecks, flattenKeys, valueAt } from './keys.mjs';
import { createSession } from './session.mjs';

/** 一个检查组的默认时限；超过就判失败，免得挂死整次运行。 */
const DEFAULT_TIMEOUT = 300_000;

function withTimeout(promise, milliseconds, label) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} 超过 ${milliseconds / 1000} 秒仍未完成`)), milliseconds);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/** 只记录检查组的出错位置和调用点，区分同一辅助函数中的多次操作。 */
function describeError(error) {
  if (!(error instanceof Error)) return String(error);
  const frames = (error.stack ?? '').matchAll(/^[ \t]+at .*?(groups\/[\w-]+\.mjs:\d+):\d+\)?$/gmu);
  const locations = [...new Set(Array.from(frames, ([, location]) => location))].slice(0, 2);
  return locations.length ? `${error.message}（${locations.join(' ← ')}）` : error.message;
}

/**
 * 跑一个检查组：给它独立的浏览器上下文（独立的 OPFS 与站点数据），收集页面错误，核对它声明的检查项键。
 * 检查组抛错、缺检查项、多出未声明的检查项、检查项没通过、出现页面错误，都记为 `problems`。
 *
 * @param {object} group 检查组：`{ name, keys, run(session), standins?, context?, persistentContext?, timeout? }`（`context` 是该组要求的浏览器上下文选项，例如窄屏视口与触屏）
 * 每个检查组默认有自己的桌面服务器（`serve`，各自的端口 = 各自的来源）：浏览器按来源隔离站点数据，
 * 所以检查组之间互不可见。这对 WebKit 尤其要紧——Playwright 的 WebKit 持久上下文即使用不同的 `userDataDir`，
 * 同一来源的 OPFS 也是共享的（实测），共用一个来源时并行的检查组会同时打开同一个库，顺序执行的检查组会看到上一组留下的库。
 * 给定固定的 `origin` 时（夹具自检要让两次运行共享来源）不另起服务器。
 *
 * @param {{ browser: import('playwright').Browser, origin?: string, serve?: () => Promise<{ origin: string, close: () => void }>, distRoot?: string, engine?: string, launchOptions?: import('playwright').LaunchOptions }} environment
 */
export async function runGroup(group, { browser, origin, serve, distRoot, engine = 'chromium', launchOptions }) {
  const startedAt = performance.now();
  const server = serve ? await serve() : null;
  const outcome = {
    group: group.name,
    result: {},
    problems: [],
    /* 结构化的问题（已知限制的判定用）：未通过的键、缺失的键、检查组异常、页面错误。 */
    failedKeys: [],
    missingKeys: [],
    extraKeys: [],
    crashed: null,
    pageErrors: [],
    seconds: 0
  };
  const session = await createSession({
    browser,
    origin: server?.origin ?? origin,
    distRoot,
    engine,
    launchOptions,
    persistentContext: group.persistentContext,
    label: group.name,
    standins: group.standins,
    context: group.context
  }).catch(error => {
    server?.close();
    throw error;
  });
  try {
    outcome.result = await withTimeout(
      group.run(session, server),
      group.timeout ?? DEFAULT_TIMEOUT,
      `检查组 ${group.name}`
    );
    const { missing, extra } = compareKeys(group.keys, flattenKeys(outcome.result));
    outcome.missingKeys.push(...missing);
    outcome.extraKeys.push(...extra);
    for (const key of missing) outcome.problems.push(`缺少检查项 ${key}`);
    for (const key of extra) outcome.problems.push(`多出未声明的检查项 ${key}`);
    for (const key of failedChecks(outcome.result)) {
      outcome.failedKeys.push(key);
      outcome.problems.push(`检查项未通过：${key} = ${JSON.stringify(valueAt(outcome.result, key))}`);
    }
  } catch (error) {
    outcome.crashed = describeError(error);
    /* 失败现场的窗口清单：窗口消失/未开这类时序挂点，直接看到当时 DOM 里的窗口状态。 */
    try {
      const windows = await session.page.evaluate(() => ({
        windows: [...document.querySelectorAll('.win')].map(node => ({
          id: node.id,
          app: node.getAttribute('data-app'),
          aria: node.getAttribute('aria-label'),
          closing: node.classList.contains('closing'),
          opening: node.classList.contains('opening'),
          front: node.classList.contains('front')
        })),
        dataProblem: !!document.querySelector('app-data-problem'),
        navigations: performance.getEntriesByType('navigation').map(entry => entry.type)
      }));
      outcome.crashed = `${outcome.crashed}；窗口清单 ${JSON.stringify(windows)}`;
    } catch {
      /* 页面已不可用（崩溃/已导航）时取不到清单，保留原异常。 */
    }
    outcome.missingKeys.push(...group.keys);
    outcome.problems.push(`检查组异常：${outcome.crashed}`);
  } finally {
    outcome.pageErrors.push(...session.errors);
    if (session.errors.length) outcome.problems.push(`页面错误：${session.errors.join(' | ')}`);
    await session.close().catch(() => undefined);
    server?.close();
    outcome.seconds = (performance.now() - startedAt) / 1000;
  }
  return outcome;
}

/**
 * 带重试地跑一个检查组：失败（有任何 problems）就整组重跑，共 `1 + retries` 次尝试，
 * 以最后一次结果判定通过或失败；另保留每次失败的原因和耗时。
 *
 * @remarks
 * 慢机上的时序漂移呈轮换式（每轮挂在不同的组），2026-11 验收轮经用户拍板：整组失败
 * 自动重试两次（共 3 次尝试），与 CI 的整 job 重试语义一致。真实回归会在三次尝试里
 * 稳定失败，不会被重试掩盖。每次尝试都是全新的浏览器上下文（`runGroup` 内部创建会话），
 * 不共享任何状态。
 *
 * @param {object} options
 * @param {object} options.group 检查组
 * @param {object} options.environment 传给 `runGroup` 的环境参数
 * @param {number} [options.retries] 失败后最多重试几次，默认 0（只跑一次）
 * @param {(outcome: object) => void} [options.onFinish] 每次尝试结束时回调
 * @param {(group: object, environment: object) => Promise<object>} [options.runOnce] 注入用：单次执行函数，默认 `runGroup`
 * @returns {Promise<object>} 最后一次的结果、尝试次数 `attempts` 和失败记录 `failedAttempts`
 */
export async function runGroupWithRetry({ group, environment, retries = 0, onFinish, runOnce = runGroup }) {
  const failedAttempts = [];
  let outcome;
  for (let attempt = 1; attempt <= retries + 1; attempt++) {
    outcome = { ...(await runOnce(group, environment)), attempts: attempt };
    const { problems, seconds } = outcome;
    if (problems.length) failedAttempts.push({ attempt, seconds, problems: [...problems] });
    onFinish?.(outcome);
    if (problems.length === 0) break;
  }
  return { ...outcome, failedAttempts };
}

/**
 * 依次或并行跑一批检查组。并行时每个检查组仍是各自的浏览器上下文，互不共享状态；
 * 耗时长的检查组（`weight` 大）先开始，缩短总时长。合并后的输出按检查组声明的顺序排列，与执行顺序无关。
 *
 * 标了 `exclusive` 的检查组（真游戏的软件 WebGL 会占满 GPU 进程与多个核）独占运行：
 * 先并行跑完其余检查组，再逐个单独跑它们，免得它们拖慢别的检查组的时序检查。
 *
 * @param {object} options
 * @param {readonly object[]} options.groups
 * @param {import('playwright').Browser} options.browser
 * @param {string} [options.origin] 固定来源（与 `serve` 二选一）
 * @param {() => Promise<{ origin: string, close: () => void }>} [options.serve] 每个检查组各起一个桌面服务器
 * @param {string} [options.distRoot] 被测产物的目录
 * @param {string} [options.engine]
 * @param {import('playwright').LaunchOptions} [options.launchOptions] 与共享浏览器相同的启动参数
 * @param {number} [options.parallel] 同时跑几个检查组，默认 1
 * @param {number} [options.retries] 每组失败后最多重试几次，默认 0（见 {@link runGroupWithRetry}）
 * @param {(outcome: object) => void} [options.onFinish] 每个检查组每次尝试结束时回调
 */
export async function runGroups({
  groups,
  browser,
  origin,
  serve,
  distRoot,
  engine,
  launchOptions,
  parallel = 1,
  retries = 0,
  onFinish
}) {
  const outcomes = new Array(groups.length);
  const byWeight = (a, b) => (groups[b].weight ?? 0) - (groups[a].weight ?? 0);
  const indexes = groups.map((_, index) => index);
  const shared = indexes.filter(index => !groups[index].exclusive).sort(byWeight);
  const exclusive = indexes.filter(index => groups[index].exclusive).sort(byWeight);
  const execute = async index => {
    outcomes[index] = await runGroupWithRetry({
      group: groups[index],
      environment: { browser, origin, serve, distRoot, engine, launchOptions },
      retries,
      onFinish
    });
  };
  const pool = async (queue, size) => {
    let cursor = 0;
    const worker = async () => {
      while (cursor < queue.length) await execute(queue[cursor++]);
    };
    await Promise.all(Array.from({ length: Math.min(size, queue.length) }, worker));
  };
  await pool(shared, parallel);
  await pool(exclusive, 1);
  return {
    outcomes,
    checks: Object.assign({}, ...outcomes.map(outcome => outcome.result)),
    problems: outcomes.flatMap(outcome => outcome.problems.map(problem => `[${outcome.group}] ${problem}`))
  };
}
