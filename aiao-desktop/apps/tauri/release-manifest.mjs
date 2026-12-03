import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, extname, resolve } from 'node:path';
import { releaseUrl } from './package.mjs';

const extensions = new Map([
  ['darwin-aarch64', '.dmg'],
  ['darwin-x86_64', '.dmg'],
  ['windows-aarch64', '.exe'],
  ['windows-x86_64', '.exe']
]);

async function digest(file) {
  const hash = createHash('sha256');
  let bytes = 0;
  for await (const chunk of createReadStream(file)) {
    hash.update(chunk);
    bytes += chunk.length;
  }
  return { sha256: hash.digest('hex'), bytes };
}

async function packageEntry(platform, artifact, version, directory) {
  const extension = extensions.get(platform);
  if (!extension) throw new Error(`Unknown installer platform: ${platform}`);
  const file = resolve(directory, artifact.file);
  const url = releaseUrl(artifact.url);
  if (extname(file).toLowerCase() !== extension || extname(url.pathname).toLowerCase() !== extension)
    throw new Error(`${platform} requires a ${extension} installer.`);
  const signature = (await readFile(`${file}.sig`, 'utf8')).trim();
  const comment = Buffer.from(signature, 'base64').toString('utf8').split('\n')[2];
  if (!comment?.startsWith('trusted comment: ') || !comment.split('\t').includes(`version:${version}`))
    throw new Error(`The ${platform} signature must be written for version ${version}.`);
  const checks = await digest(file);
  if (!checks.bytes) throw new Error(`The ${platform} installer is empty.`);
  return { platform, asset: { url: url.href, signature }, installer: { url: url.href, ...checks } };
}

export async function assembleRelease({ version, source, platforms }, directory = '.') {
  if (typeof version !== 'string' || !/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/u.test(version))
    throw new Error('Set the stable installer version as major.minor.patch.');
  releaseUrl(source);
  const entries = Object.entries(platforms ?? {});
  if (!entries.length) throw new Error('Provide at least one signed installer.');
  const items = await Promise.all(
    entries.map(([platform, artifact]) => packageEntry(platform, artifact, version, directory))
  );
  return {
    update: { version, platforms: Object.fromEntries(items.map(({ platform, asset }) => [platform, asset])) },
    installers: {
      version,
      source,
      platforms: Object.fromEntries(items.map(({ platform, installer }) => [platform, installer]))
    }
  };
}

if (import.meta.main) {
  const [, , input, output] = process.argv;
  if (!input || !output) throw new Error('Pass the release input JSON and the output directory.');
  const inputPath = resolve(input);
  const { update, installers } = await assembleRelease(
    JSON.parse(await readFile(inputPath, 'utf8')),
    dirname(inputPath)
  );
  await mkdir(output, { recursive: true });
  await Promise.all([
    writeFile(resolve(output, 'latest.json'), `${JSON.stringify(update, null, 2)}\n`),
    writeFile(resolve(output, 'installers.json'), `${JSON.stringify(installers, null, 2)}\n`)
  ]);
}
