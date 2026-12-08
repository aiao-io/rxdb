import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createInterface } from 'node:readline';
import { parseEnv } from 'node:util';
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
  const model = await modelOptions(process.env);
  if ((model.apiKey || model.authToken) && !model.pairingCode)
    throw new Error('Set AIAO_GATEWAY_PAIRING_CODE in the operator environment or model environment file.');
  const gateway = await operatorGateway(origin, model.apiKey, {
    baseUrl: model.baseUrl,
    authToken: model.authToken,
    historyRoot,
    tls,
    pairingCode: model.pairingCode,
    codingRoot: process.env.AIAO_CODING_WORKTREE,
    overlayRoot: process.env.AIAO_OVERLAY_WORKTREE,
    shell
  });
  const address = tls ? `Gateway address: ${gateway.url}` : `Gateway port: ${new URL(gateway.url).port}`;
  const terminal = createInterface({ input, output, terminal: false });
  const quit = () => terminal.close();
  try {
    const enter = model.pairingCode ? 'enable fixed code' : 'replace code';
    output.write(`Desktop origin: ${origin}\n${address}\nEnter = ${enter}; revoke = disconnect; quit = stop.\n`);
    if (historyRoot && gateway.directory) output.write(`Session history: ${gateway.directory} (retained after quit)\n`);
    const issue = () => {
      const code = gateway.issue();
      output.write(model.pairingCode ? 'Fixed pairing code enabled.\n' : `One-time code (60s): ${code}\n`);
    };
    issue();
    for (const event of ['SIGINT', 'SIGTERM']) process.once(event, quit);
    terminal.once('SIGINT', quit);
    terminal.on('line', line => {
      if (line.trim() === 'quit') return quit();
      if (line.trim() === 'revoke') {
        gateway.revoke();
        if (model.pairingCode) {
          output.write('Fixed pairing code disabled. Press Enter to enable it again.\n');
          return;
        }
      }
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

async function modelOptions(env) {
  const {
    ANTHROPIC_API_KEY: apiKey,
    ANTHROPIC_AUTH_TOKEN: authToken,
    ANTHROPIC_BASE_URL: baseUrl,
    AIAO_CODING_MODEL_ENV: file,
    AIAO_GATEWAY_PAIRING_CODE: pairingCode
  } = env;
  if (!file) return { apiKey, authToken, baseUrl, pairingCode };
  if (apiKey || authToken || baseUrl) throw new Error('Use the model environment file or the ANTHROPIC variables.');
  const { BASE_URL, KEY, AIAO_GATEWAY_PAIRING_CODE } = parseEnv(await readFile(file, 'utf8'));
  if (!BASE_URL || !KEY) throw new Error('The model environment file must contain BASE_URL and KEY.');
  return { apiKey: KEY, baseUrl: BASE_URL, pairingCode: pairingCode ?? AIAO_GATEWAY_PAIRING_CODE };
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
