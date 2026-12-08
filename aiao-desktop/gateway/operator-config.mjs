import { readFile } from 'node:fs/promises';
import { parseEnv } from 'node:util';

export const CODING_EFFORT_LEVELS = ['low', 'medium', 'high', 'xhigh', 'max'];

export const MODEL_ID = /^[A-Za-z\d][A-Za-z\d._:/-]{0,127}$/u;

function commaList(value, check, label) {
  const entries = [
    ...new Set(
      value
        .split(',')
        .map(entry => entry.trim())
        .filter(Boolean)
    )
  ];
  for (const entry of entries) check(entry, label);
  return entries;
}

/**
 * 模型名单可由操作者显式指定，未指定时交由网关读取。强度默认开放五档。
 */
export function codingChoices(env) {
  const models =
    env.AIAO_CODING_MODELS === undefined ?
      undefined
    : commaList(
        env.AIAO_CODING_MODELS,
        (entry, label) => {
          if (!MODEL_ID.test(entry)) throw new Error(`${label} entries must be model IDs like claude-opus-5-5.`);
        },
        'AIAO_CODING_MODELS'
      );
  const efforts =
    env.AIAO_CODING_EFFORTS === undefined ?
      CODING_EFFORT_LEVELS
    : commaList(
        env.AIAO_CODING_EFFORTS,
        (entry, label) => {
          if (!CODING_EFFORT_LEVELS.includes(entry))
            throw new Error(`${label} entries must be one of ${CODING_EFFORT_LEVELS.join(', ')}.`);
        },
        'AIAO_CODING_EFFORTS'
      );
  if (models && models.length > 20) throw new Error('AIAO_CODING_MODELS supports at most 20 model IDs.');
  return { models, efforts };
}

export async function modelOptions(env) {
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
