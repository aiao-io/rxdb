import type { TextToSpeechJobRequest } from '@aiao-media/api-contracts';
import { reject } from './product-http.ts';

const languages: Readonly<Record<string, string>> = {
  'zh-CN': 'Chinese',
  'zh-TW': 'Chinese',
  'zh-HK': 'Chinese,Yue',
  zh: 'Chinese',
  yue: 'Chinese,Yue',
  en: 'English',
  'en-US': 'English',
  'en-GB': 'English',
  auto: 'auto'
};

/** 将目录选项映射到 MiniMax 的非流式 WAV 合成请求。 */
export function miniMaxSpeechBody(request: TextToSpeechJobRequest, model: string) {
  const language = languages[request.language];
  if (typeof language !== 'string' || request.speed < 0.5 || request.speed > 2)
    reject(400, 'MiniMax 配音不支持所选语言或语速。');
  return {
    model,
    text: request.text,
    stream: false,
    output_format: 'hex',
    language_boost: language,
    voice_setting: { voice_id: request.voiceId, speed: request.speed },
    audio_setting: { sample_rate: 32000, channel: 1, format: 'wav' }
  };
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : {};
}

/** MiniMax 明确拒绝本次合成，可以释放任务预占的积分。 */
export class MiniMaxSpeechRejected extends Error {}

const rejectedCodes = new Set([
  1002, 1004, 1008, 1026, 1042, 1045, 2013, 20132, 2014, 2022, 2042, 2043, 2045, 2046, 2047, 2049, 2053, 2054,
  2056, 2057, 2061, 2062, 2067, 2068, 2069
]);

/** 验证同步合成的最终回执，按音频字节上限解码十六进制原文。 */
export function miniMaxSpeechAudio(value: unknown, maxBytes: number): Uint8Array<ArrayBuffer> {
  const result = record(value);
  const data = record(result['data']);
  const hex = data['audio'];
  const code = record(result['base_resp'])['status_code'];
  if (typeof code === 'number' && rejectedCodes.has(code) && !hex)
    throw new MiniMaxSpeechRejected(`MiniMax 拒绝配音请求（${code}）。`);
  if (code !== 0 || data['status'] !== 2) reject(502, 'MiniMax 未返回成功的配音结果。');
  if (typeof hex !== 'string' || !hex.length || hex.length > 2 * maxBytes || hex.length % 2 || /[^a-fA-F0-9]/.test(hex))
    reject(502, 'MiniMax 配音数据无效。');
  const audio = new Uint8Array(hex.length / 2);
  for (let i = 0; i < audio.length; i++) audio[i] = Number.parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return audio;
}
