/** 部署命令行（`bootstrap.ts`）的任务：执行迁移、设置专用角色口令、归档审计，或初始化一个团队工作区。 */
export type BootstrapTask = 'migrate' | 'service-password' | 'archive-audit' | 'initialize';

const flags: Readonly<Record<string, Exclude<BootstrapTask, 'initialize'>>> = {
  '--migrate': 'migrate',
  '--service-password': 'service-password',
  '--archive-audit': 'archive-audit'
};

/**
 * 解析部署命令行的参数（不含 node 与脚本路径）：至多一个任务旗标，不带参数即初始化工作区。
 * 未知参数（含拼错的旗标）或同时给出两个任务旗标都直接抛错：三个分支的副作用完全不同，初始化会真实写入团队工作区，
 * 不能让拼错的旗标静默落入它，也不能让多给的旗标按先后被悄悄忽略。错误只写到终端，不经 HTTP 返回。
 */
export function bootstrapTask(args: readonly string[]): BootstrapTask {
  const unknown = args.filter(arg => !Object.hasOwn(flags, arg));
  if (unknown.length) throw new Error(`Unknown bootstrap arguments: ${unknown.join(' ')}`);
  const tasks = [...new Set(args.map(arg => flags[arg]))];
  if (tasks.length > 1) throw new Error(`Choose one bootstrap task, got: ${args.join(' ')}`);
  return tasks[0] ?? 'initialize';
}
