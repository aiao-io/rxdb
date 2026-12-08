import { readFile } from 'node:fs/promises';
import { parseEnv } from 'node:util';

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
