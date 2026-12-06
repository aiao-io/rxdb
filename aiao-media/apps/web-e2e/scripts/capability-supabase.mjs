import { spawn } from 'node:child_process';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { access, cp, mkdir, mkdtemp, readFile, realpath, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import sharp from 'sharp';
import {
  buildSupabaseConfig,
  fingerprintSupabaseConfig,
  supabaseHeaders
} from '../../web/scripts/build-supabase-config.mjs';

const media = resolve(import.meta.dirname, '../../..');
const suite = resolve(media, 'apps/web-e2e');
const source = join(media, 'infra/supabase');
const temporary = await realpath(await mkdtemp(join(tmpdir(), 'aiao-capability-')));
const infra = join(temporary, 'aiao-media/infra/supabase');
const script = join(temporary, 'aiao-media/scripts/supabase/supabase-local.mjs');
const project = 'aiao-capability-' + randomUUID().slice(0, 8);
const environment = { ...process.env, COMPOSE_PROJECT_NAME: project };
const port = 4497;
const origin = 'http://127.0.0.1:' + port;
const digest = value => createHash('sha256').update(value).digest('hex');

function child(command, args, env = environment, cwd = suite) {
  const proc = spawn(command, args, { cwd, env, stdio: 'inherit' });
  const done = new Promise((yes, no) => {
    proc.on('error', no);
    proc.on('exit', (code, signal) => (code === 0 ? yes() : no(new Error(command + ' exited ' + (code ?? signal)))));
  });
  return { proc, done };
}

async function prepare() {
  await mkdir(infra, { recursive: true });
  await mkdir(resolve(script, '..'), { recursive: true });
  await cp(join(media, 'scripts/supabase/supabase-local.mjs'), script);
  for (const name of ['init', 'functions', 'migrations', 'docker-compose.yml'])
    await symlink(join(source, name), join(infra, name));
  const kong = await readFile(join(source, 'kong.template.yml'), 'utf8');
  await writeFile(join(infra, 'kong.template.yml'), kong.replace('http://127.0.0.1:4399', origin));
  await symlink(resolve(media, '../docker'), join(temporary, 'docker'));
  await writeFile(join(infra, 'ports.env'), 'API_PORT=55321\nDB_PORT=55322\nSTUDIO_PORT=55323\nMAIL_PORT=55324\n');
  await child(process.execPath, [script, 'up']).done;
  await child(process.execPath, [script, 'migrate']).done;
}

let relay;
try {
  const assets = join(temporary, 'assets');
  await cp(join(media, 'apps/web/dist/browser'), assets, { recursive: true });
  await access(join(assets, 'admin/index.html'));
  await prepare();
  const { localEnvironment } = await import(pathToFileURL(script));
  const local = await localEnvironment();
  await buildSupabaseConfig(local.publicEnv, join(assets, 'app-config.js'));
  await fingerprintSupabaseConfig(assets);
  const template = await readFile(join(media, 'apps/web/public/_headers'), 'utf8');
  await writeFile(join(assets, '_headers'), supabaseHeaders(template, { url: local.url, anonKey: local.env.ANON_KEY }));

  const config = JSON.parse(await readFile(join(media, 'apps/api/wrangler.json'), 'utf8'));
  const asr = randomBytes(24).toString('hex');
  const tts = randomBytes(24).toString('hex');
  const color = { width: 96, height: 54, channels: 3, background: '#527482' };
  const png = (await sharp({ create: color }).png().toBuffer()).toString('base64');
  const jpeg = (await sharp({ create: color }).jpeg().toBuffer()).toString('base64');
  const localConfig = {
    ...config.env['local-first'],
    name: project,
    main: join(suite, 'scripts/capability-provider.mjs'),
    compatibility_date: config.compatibility_date,
    migrations: config.migrations,
    assets: { ...config.assets, directory: assets },
    define: {
      FIXTURE_SUPABASE_ORIGIN: JSON.stringify(local.url),
      FIXTURE_IMAGE_PNG: JSON.stringify(png),
      FIXTURE_IMAGE_JPEG: JSON.stringify(jpeg),
      ASR_CREDENTIAL_HASH: JSON.stringify(digest(asr)),
      TTS_CREDENTIAL_HASH: JSON.stringify(digest(tts))
    }
  };
  const configFile = join(temporary, 'wrangler.json');
  await writeFile(configFile, JSON.stringify(localConfig));
  await writeFile(
    join(temporary, '.dev.vars'),
    [
      'MEDIA_SUPABASE_URL=' + local.url,
      'MEDIA_SUPABASE_ANON_KEY=' + local.env.ANON_KEY,
      'MEDIA_SUPABASE_SERVICE_ROLE_KEY=' + local.env.SERVICE_ROLE_KEY
    ].join('\n'),
    { mode: 0o600 }
  );
  relay = child(
    join(media, 'apps/api/node_modules/.bin/wrangler'),
    [
      'dev',
      '--config',
      configFile,
      '--local',
      '--port',
      String(port),
      '--persist-to',
      join(temporary, 'worker-state'),
      '--show-interactive-dev-session',
      'false',
      '--log-level',
      'error'
    ],
    { ...environment, CLOUDFLARE_INCLUDE_PROCESS_ENV: 'false' },
    temporary
  );
  relay.done.catch(() => undefined);
  let ready = false;
  for (let i = 0; i < 100 && !ready; i++) {
    await Promise.race([relay.done, delay(300)]);
    ready = await fetch(origin + '/api/installation')
      .then(async response => {
        const status = await response.json();
        return response.ok && status.auth?.url === local.url && status.auth?.anonKey === local.env.ANON_KEY;
      })
      .catch(() => false);
  }
  if (!ready) throw new Error('隔离 Worker 未就绪。');
  const fixture = {
    ...environment,
    AIAO_FIXTURE_SUPABASE: local.url,
    AIAO_FIXTURE_ANON: local.env.ANON_KEY,
    AIAO_FIXTURE_SERVICE: local.env.SERVICE_ROLE_KEY,
    AIAO_FIXTURE_ORIGIN: origin,
    AIAO_FIXTURE_RESULTS: join(temporary, 'results'),
    AIAO_FIXTURE_PNG: png,
    AIAO_FIXTURE_JPEG: jpeg,
    AIAO_FIXTURE_ASR: asr,
    AIAO_FIXTURE_TTS: tts
  };
  const backend = process.argv.includes('--backend-rxdb');
  if (backend) {
    await child(
      'pnpm',
      [
        'exec',
        'vitest',
        'run',
        '--config',
        'vitest.config.mts',
        '--no-file-parallelism',
        'src/backend-rxdb/backend-rxdb.local.integration.spec.ts',
        'src/backend-rxdb/config-sync.local.integration.spec.ts'
      ],
      { ...fixture, AIAO_MEDIA_RUN_LOCAL_SUPABASE: '1' },
      join(media, 'apps/api')
    ).done;
  }
  await child('pnpm', ['exec', 'playwright', 'test', '-c', 'capability.config.ts'], {
    ...fixture,
    AIAO_FIXTURE_SYNC_MANAGEMENT: process.argv.includes('--sync-management') ? '1' : '0',
    AIAO_FIXTURE_BACKEND_RXDB: backend ? '1' : '0'
  }).done;
} finally {
  if (relay) {
    relay.proc.kill('SIGTERM');
    await relay.done.catch(() => undefined);
  }
  try {
    if (
      await access(join(infra, '.env')).then(
        () => true,
        () => false
      )
    )
      await child('docker', [
        'compose',
        '-p',
        project,
        '--env-file',
        join(infra, '.env'),
        '--env-file',
        join(infra, 'ports.env'),
        '-f',
        join(infra, 'docker-compose.yml'),
        'down',
        '-v'
      ]).done;
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
}
