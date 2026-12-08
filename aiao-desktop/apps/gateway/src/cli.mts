#!/usr/bin/env node
import { join } from 'node:path';
import { startAdmin } from './admin.mjs';
import { adminToken, loadConfig, saveConfig, stateDirectory, type Config } from './config.mjs';
import { codingChoices, codingHistoryOptions, modelOptions } from './core/operator-config.mjs';
import { modelBase, operatorGateway, type Gateway } from './core/operator.mjs';
import { tlsListenerOptions } from './core/tls-listener.mjs';

const usage = `Usage: aiao-gateway <serve|doctor>
  serve   Start the gateway and its local configuration page
  doctor  Check configuration and model credentials without starting the service`;

function port(key: string, value: string | undefined, defaultPort: number): number {
  if (value === undefined) return defaultPort;
  const number = Number(value);
  if (!/^\d+$/u.test(value) || !Number.isInteger(number) || number > 65535) {
    throw new Error(`${key} must be a port from 0 to 65535.`);
  }
  return number;
}

async function settings(env: NodeJS.ProcessEnv) {
  const directory = stateDirectory(env);
  const config = await loadConfig(directory, {
    origin: env.AIAO_DESKTOP_ORIGIN ?? 'https://desktop.aiao.io',
    codingRoot: env.AIAO_CODING_WORKTREE ?? '',
    projectsRoot: env.AIAO_CODING_PROJECTS_ROOT,
    historyRoot: env.AIAO_CODING_HISTORY_ROOT ?? ''
  });
  return {
    directory,
    config,
    adminPort: port('AIAO_GATEWAY_ADMIN_PORT', env.AIAO_GATEWAY_ADMIN_PORT, 4413),
    loopbackPort: port('AIAO_GATEWAY_LOOPBACK_PORT', env.AIAO_GATEWAY_LOOPBACK_PORT, 4414)
  };
}

async function modelSettings(env: NodeJS.ProcessEnv, config: Config) {
  const model = await modelOptions(env);
  if (model.apiKey && model.authToken) throw new Error('Set only one of ANTHROPIC_API_KEY or ANTHROPIC_AUTH_TOKEN.');
  modelBase(model.baseUrl);
  const tls = tlsListenerOptions(env);
  if (tls && !config.origin.startsWith('https://')) throw new Error('LAN connections require an HTTPS desktop origin.');
  return { model, tls, choices: codingChoices(env) };
}

async function serve(env: NodeJS.ProcessEnv): Promise<void> {
  const { directory, config, adminPort, loopbackPort } = await settings(env);
  const token = await adminToken(directory);
  let saved = config;
  let lastWrite = Promise.resolve();
  let gateway: Gateway | undefined;
  let modelConfigured = false;
  let fixedPairing = false;
  let problem: string | undefined;
  const admin = await startAdmin({
    token,
    port: adminPort,
    status: () => ({
      phase:
        gateway ? 'ready'
        : problem ? 'error'
        : 'unconfigured',
      endpoint: gateway?.url ?? null,
      config: saved,
      restartRequired: JSON.stringify(saved) !== JSON.stringify(config),
      modelConfigured,
      problem
    }),
    save(next) {
      const write = lastWrite.then(async () => {
        await saveConfig(directory, next);
        saved = next;
      });
      lastWrite = write.catch(() => undefined);
      return write;
    },
    issue: () => {
      const code = gateway?.issue();
      return code ? { code, expiresIn: fixedPairing ? null : 60 } : undefined;
    },
    revoke: () => gateway?.revoke()
  });
  let stop!: () => void;
  const stopped = new Promise<void>(resolve => {
    stop = resolve;
  });
  process.once('SIGINT', stop);
  process.once('SIGTERM', stop);
  try {
    try {
      const { model, tls, choices } = await modelSettings(env, config);
      modelConfigured = Boolean(model.apiKey || model.authToken);
      if (modelConfigured) {
        gateway = await operatorGateway(config.origin, model.apiKey, {
          baseUrl: model.baseUrl,
          authToken: model.authToken,
          pairingCode: model.pairingCode,
          tls,
          ...codingHistoryOptions(env, config.historyRoot, directory),
          codingRoot: config.codingRoot || undefined,
          projectsRoot: config.projectsRoot,
          ...choices,
          overlayRoot: config.codingRoot || undefined,
          loopbackPort
        });
        fixedPairing = model.pairingCode !== undefined;
        if (fixedPairing) gateway.issue();
      }
    } catch (error) {
      problem = error instanceof Error ? error.message : 'Gateway startup failed.';
    }
    if (problem) console.error(`Gateway unavailable: ${problem}`);
    if (gateway) console.log(`Gateway endpoint: ${gateway.url}`);
    if (gateway?.transcriptDirectory) console.log(`Session history: ${gateway.transcriptDirectory}`);
    console.log(`Gateway admin: ${admin.url}`);
    console.log(`Admin token file: ${join(directory, 'admin-token')}`);
    await stopped;
  } finally {
    process.off('SIGINT', stop);
    process.off('SIGTERM', stop);
    await Promise.all([admin.close(), gateway?.close()]);
  }
}

async function main(): Promise<void> {
  const [command, ...args] = process.argv.slice(2);
  if (args.length === 0 && command === 'serve') return serve(process.env);
  if (args.length === 0 && command === 'doctor') {
    const { config } = await settings(process.env);
    const { model, tls } = await modelSettings(process.env, config);
    const configured = Boolean(model.apiKey || model.authToken);
    console.log(
      `Desktop origin: ${config.origin}\nModel credential: ${configured ? 'configured' : 'missing'}\nListener: ${tls ? 'LAN HTTPS' : 'loopback HTTP'}`
    );
    process.exitCode = configured ? 0 : 1;
    return;
  }
  console.log(usage);
  process.exitCode = command === undefined || command === '--help' || command === '-h' ? 0 : 1;
}

main().catch((error: Error) => {
  console.error(error.message);
  process.exitCode = 1;
});
