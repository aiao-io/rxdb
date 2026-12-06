import { parseArgs } from 'node:util';

import { ENGINES } from '../fixtures/engines.mjs';

export const USAGE = `用法：node src/smoke.mjs [选项]

  --list                列出全部检查组名（每行一个）后退出
  --group=<名>[,<名>]   只跑指定的检查组；可重复给出。省略时跑当前引擎的默认检查组
  --engine=<引擎>       chromium（默认）| firefox | webkit
  --channel=<通道>      仅限 chromium 引擎：chromium 用 Playwright 完整浏览器，chrome 用本机 Chrome；不传时保持默认
  --parallel=<数>       同时跑几个检查组（每组各自的浏览器上下文），默认 3；独占的检查组（真游戏）总是单独跑
  --retries=<数>        整组失败后自动重跑的次数（共 1+retries 次尝试），默认 2；慢机轮换式漂移用，真实回归会稳定失败
  --dist=<目录>         托管另一份 web 产物（默认 dist/aiao-desktop/apps/web/browser；也可用环境变量 AIAO_DESKTOP_DIST）
  --report=<文件>       保存环境、产物摘要、逐项结果与已知限制的 JSON 报告
  --virtual-audio-output 无头 Chromium 使用虚拟音频输出，不验证实际扬声器
  --headed              显示浏览器窗口
  --help                显示本说明`;

/**
 * 解析冒烟入口的命令行参数。未知参数、未知引擎与非法并行数直接报错，不静默忽略。
 *
 * @param {readonly string[]} argv
 */
export function parseArguments(argv) {
  const { values } = parseArgs({
    args: [...argv],
    options: {
      list: { type: 'boolean', default: false },
      group: { type: 'string', multiple: true },
      engine: { type: 'string', default: 'chromium' },
      channel: { type: 'string' },
      parallel: { type: 'string', default: '3' },
      retries: { type: 'string', default: '2' },
      dist: { type: 'string' },
      report: { type: 'string' },
      'virtual-audio-output': { type: 'boolean', default: false },
      headed: { type: 'boolean', default: false },
      help: { type: 'boolean', default: false }
    },
    strict: true
  });
  if (!Object.keys(ENGINES).includes(values.engine))
    throw new Error(`未知的浏览器引擎：${values.engine}（可选：${Object.keys(ENGINES).join('、')}）`);
  if (
    values.channel !== undefined &&
    (values.engine !== 'chromium' || !['chromium', 'chrome'].includes(values.channel))
  )
    throw new Error('--channel 只支持 chromium 引擎下的 chromium 或 chrome');
  if (values['virtual-audio-output'] && (values.headed || values.engine !== 'chromium'))
    throw new Error('--virtual-audio-output 仅支持无头 Chromium');
  const parallel = Number(values.parallel);
  if (!Number.isInteger(parallel) || parallel < 1 || parallel > 8)
    throw new Error(`--parallel 必须是 1～8 的整数，收到：${values.parallel}`);
  const retries = Number(values.retries);
  if (!Number.isInteger(retries) || retries < 0 || retries > 5)
    throw new Error(`--retries 必须是 0～5 的整数，收到：${values.retries}`);
  const groups = values.group?.flatMap(value => value.split(',')).filter(Boolean);
  return {
    list: values.list,
    help: values.help,
    groups: groups?.length ? groups : null,
    engine: values.engine,
    channel: values.channel,
    parallel,
    retries,
    dist: values.dist,
    virtualAudioOutput: values['virtual-audio-output'],
    headed: values.headed,
    report: values.report
  };
}

/**
 * 按名字选检查组：不指定时是当前引擎的默认检查组；指定未知或不支持的组时报错。
 *
 * @template {{ name: string, default?: boolean, engines?: readonly string[] }} G
 * @param {readonly G[]} all
 * @param {readonly string[] | null} names
 * @param {string} [engine]
 * @returns {G[]}
 */
export function selectGroups(all, names, engine = 'chromium') {
  const supports = group => !group.engines || group.engines.includes(engine);
  if (!names) return all.filter(group => group.default !== false && supports(group));
  const known = new Set(all.map(group => group.name));
  const unknown = names.filter(name => !known.has(name));
  if (unknown.length) throw new Error(`未知的检查组：${unknown.join('、')}（可选：${[...known].join('、')}）`);
  const selected = all.filter(group => names.includes(group.name));
  const unsupported = selected.filter(group => !supports(group)).map(group => group.name);
  if (unsupported.length) throw new Error(`引擎 ${engine} 不支持检查组：${unsupported.join('、')}`);
  return selected;
}
