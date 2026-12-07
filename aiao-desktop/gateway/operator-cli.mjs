import { once } from 'node:events';
import { createInterface } from 'node:readline';
import { operatorGateway } from './operator.mjs';
import { tlsListenerOptions } from './tls-listener.mjs';

/** 只在输入输出均为终端时启动，不把配对码写入重定向日志或 URL。 */
async function main() {
  const { stdin: input, stdout: output } = process;
  if (!input.isTTY || !output.isTTY) throw new Error('Run the gateway in an interactive terminal without redirects.');
  const origin = process.env.AIAO_DESKTOP_ORIGIN ?? 'http://127.0.0.1:4411';
  const historyRoot = process.env.AIAO_CODING_HISTORY_ROOT;
  const tls = tlsListenerOptions(process.env);
  const socketPath = process.env.AIAO_SHELL_DOCKER_SOCKET;
  const imageId = process.env.AIAO_SHELL_IMAGE_ID;
  const shell = socketPath || imageId ? { socketPath, imageId } : undefined;
  const gateway = await operatorGateway(origin, process.env.ANTHROPIC_API_KEY, {
    baseUrl: process.env.ANTHROPIC_BASE_URL,
    authToken: process.env.ANTHROPIC_AUTH_TOKEN,
    historyRoot,
    tls,
    overlayRoot: process.env.AIAO_OVERLAY_WORKTREE,
    shell
  });
  const address = tls ? `Gateway address: ${gateway.url}` : `Gateway port: ${new URL(gateway.url).port}`;
  const terminal = createInterface({ input, output, terminal: false });
  const quit = () => terminal.close();
  try {
    output.write(`Desktop origin: ${origin}\n${address}\nEnter = replace code; revoke = disconnect; quit = stop.\n`);
    if (historyRoot && gateway.directory) output.write(`Session history: ${gateway.directory} (retained after quit)\n`);
    const issue = () => output.write(`One-time code (60s): ${gateway.issue()}\n`);
    issue();
    for (const event of ['SIGINT', 'SIGTERM']) process.once(event, quit);
    terminal.once('SIGINT', quit);
    terminal.on('line', line => {
      if (line.trim() === 'quit') return quit();
      if (line.trim() === 'revoke') gateway.revoke();
      issue();
    });
    await once(terminal, 'close');
  } finally {
    for (const event of ['SIGINT', 'SIGTERM']) process.off(event, quit);
    terminal.close();
    input.pause();
    await gateway.close();
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
