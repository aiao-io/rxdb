import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { releaseManifestEndpoints, releaseUrl } from './package.mjs';
import { manifestPairSha256, sha256 } from './release-manifest-fingerprint.mjs';

const format = 'aiao-desktop.native-release-conformance';
const manifestTimeout = 30_000;
const installerTimeout = 300_000;
const fingerprint = bytes => ({ bytes: bytes.length, sha256: sha256(bytes) });
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function localManifest(bytes, label) {
  let doc;
  try {
    doc = JSON.parse(bytes);
  } catch {
    throw new Error(`Invalid local ${label} manifest JSON.`);
  }
  assert(
    record(doc) &&
      typeof doc.version === 'string' &&
      /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/u.test(doc.version) &&
      record(doc.platforms),
    `Invalid local ${label} manifest.`
  );
  return doc;
}

function localPublication(latestBytes, installerBytes) {
  const latest = localManifest(latestBytes, 'latest');
  const installers = localManifest(installerBytes, 'installers');
  assert.equal(latest.version, installers.version, 'Versions differ between local manifests.');
  releaseUrl(installers.source);
  const endpoints = releaseManifestEndpoints(installers.endpoints?.latest, installers.endpoints?.installers);
  const platforms = Object.keys(installers.platforms);
  assert(
    platforms.length > 0 &&
      platforms.length === Object.keys(latest.platforms).length &&
      platforms.every(platform => Object.hasOwn(latest.platforms, platform)),
    'Platforms differ between local manifests or are missing.'
  );
  const assets = platforms.map(platform => {
    const installer = installers.platforms[platform];
    const update = latest.platforms[platform];
    assert(
      record(installer) &&
        record(update) &&
        typeof update.signature === 'string' &&
        update.signature.trim() &&
        typeof installer.url === 'string' &&
        installer.url === update.url &&
        Number.isSafeInteger(installer.bytes) &&
        installer.bytes > 0 &&
        typeof installer.sha256 === 'string' &&
        /^[a-f0-9]{64}$/u.test(installer.sha256),
      `Invalid local installer entry or URL mismatch for ${platform}.`
    );
    return { platform, url: releaseUrl(installer.url).href, bytes: installer.bytes, sha256: installer.sha256 };
  });
  return { version: latest.version, endpoints, assets };
}

async function compareResponse(fetchImpl, url, label, expected, timeout) {
  const response = await fetchImpl(url, {
    method: 'GET',
    redirect: 'manual',
    cache: 'no-store',
    signal: AbortSignal.timeout(timeout)
  });
  if (response.status !== 200 || !response.body) {
    await response.body?.cancel();
    throw new Error(`${label} returned HTTP ${response.status} or has no body; expected 200 with a body.`);
  }
  const hash = createHash('sha256');
  let bytes = 0;
  for await (const chunk of response.body) {
    bytes += chunk.byteLength;
    assert(bytes <= expected.bytes, `${label} exceeds the pinned byte count.`);
    hash.update(chunk);
  }
  const sha256 = hash.digest('hex');
  assert(bytes === expected.bytes && sha256 === expected.sha256, `${label} differs from the pinned bytes or SHA-256.`);
  return { bytes, sha256 };
}

/** 对账由本地发行验签任务生成的清单及线上安装包，不写文件，也不验证安装或系统签名。 */
export async function verifyLiveRelease({
  latestUrl,
  installersUrl,
  latest,
  installers,
  expectedManifestPairSha256,
  fetchImpl = fetch
}) {
  assert(
    typeof expectedManifestPairSha256 === 'string' && /^[a-f0-9]{64}$/u.test(expectedManifestPairSha256),
    'Expected manifest pair SHA-256 is invalid.'
  );
  const pair = manifestPairSha256(latest, installers);
  assert(pair === expectedManifestPairSha256, 'Local manifest pair SHA-256 does not match the release receipt.');
  const requested = releaseManifestEndpoints(latestUrl, installersUrl);
  const { version, endpoints, assets } = localPublication(latest, installers);
  assert(
    requested.latest === endpoints.latest,
    'The latest manifest URL does not match the approved publication endpoint.'
  );
  assert(
    requested.installers === endpoints.installers,
    'The installers manifest URL does not match the approved publication endpoint.'
  );
  const manifests = new Map();
  for (const [label, body] of [
    ['latest', latest],
    ['installers', installers]
  ]) {
    const url = endpoints[label];
    const result = await compareResponse(fetchImpl, url, `${label} manifest`, fingerprint(body), manifestTimeout);
    manifests.set(label, { url, ...result });
  }
  const verified = new Map();
  for (const { platform, url, bytes, sha256 } of assets) {
    const result = await compareResponse(fetchImpl, url, `${platform} installer`, { bytes, sha256 }, installerTimeout);
    verified.set(platform, result);
  }
  return {
    version,
    manifestPairSha256: pair,
    manifests: Object.fromEntries(manifests),
    installers: Object.fromEntries(verified)
  };
}

if (import.meta.main) {
  try {
    const [directory, expectedManifestPairSha256, installersUrl, ...extra] = process.argv.slice(2);
    const latestUrl = process.env.AIAO_DESKTOP_UPDATE_ENDPOINT?.trim();
    assert(
      directory && expectedManifestPairSha256 && installersUrl && latestUrl && !extra.length,
      'Set AIAO_DESKTOP_UPDATE_ENDPOINT and pass <verified-manifest-dir> <manifest-pair-sha256> <online-installers.json-URL>.'
    );
    const [latest, installers] = await Promise.all(
      ['latest.json', 'installers.json'].map(file => readFile(join(directory, file)))
    );
    const receipt = await verifyLiveRelease({
      latestUrl,
      installersUrl,
      latest,
      installers,
      expectedManifestPairSha256
    });
    console.log(JSON.stringify({ format, checkedAt: new Date().toISOString(), ...receipt }, null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
