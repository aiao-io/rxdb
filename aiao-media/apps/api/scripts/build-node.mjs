import { build } from 'esbuild';

await build({
  entryPoints: ['src/node-server.ts'],
  outfile: 'dist-node/server.mjs',
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node26',
  packages: 'bundle',
  sourcemap: false
});

await build({
  entryPoints: ['src/backend-rxdb/node.ts'],
  outfile: 'dist-node/backend-rxdb.mjs',
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node26',
  packages: 'external',
  external: ['@aiao/*'],
  alias: { '@aiao-media/domain': '../../packages/domain/src/index.ts' }
});
