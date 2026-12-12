import { execFileSync } from 'node:child_process';
import { chmod, copyFile, cp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { dirname } = import.meta;
const product = join(dirname, '../..');
const root = join(product, '..');
const out = join(root, 'dist/aiao-desktop/apps/gateway');

await rm(out, { recursive: true, force: true });
execFileSync(process.execPath, [require.resolve('typescript/bin/tsc'), '-p', join(dirname, 'tsconfig.json')], {
  stdio: 'inherit'
});
const core = join(product, 'gateway');
const coreOut = join(out, 'core');
await mkdir(coreOut);
const runtimeFiles = (await readdir(core)).filter(
  name => /^(?!.*\.spec\.mjs$).+\.(mjs|html)$/u.test(name) && name !== 'operator-cli.mjs'
);
await Promise.all(runtimeFiles.map(name => copyFile(join(core, name), join(coreOut, name))));
await cp(join(dirname, 'web'), join(out, 'web'), { recursive: true });
await cp(join(dirname, 'deploy'), join(out, 'deploy'), { recursive: true });
await copyFile(join(dirname, 'README.md'), join(out, 'README.md'));
await copyFile(join(root, 'LICENSE'), join(out, 'LICENSE'));
await chmod(join(out, 'cli.mjs'), 0o755);
const { dependencies } = JSON.parse(await readFile(join(product, 'package.json'), 'utf8'));
const { license, repository } = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
await writeFile(
  join(out, 'package.json'),
  JSON.stringify(
    {
      name: '@aiao-desktop/gateway',
      version: '0.2.0',
      description: 'Aiao Desktop Gateway with a local configuration page',
      license,
      repository,
      engines: { node: '>=26' },
      bin: { 'aiao-gateway': './cli.mjs' },
      files: ['*.mjs', 'core', 'web', 'deploy'],
      dependencies
    },
    null,
    2
  ) + '\n'
);
