export const DEFAULT_LOCAL_CHAT_MODEL = 'SmolLM2-135M-Instruct-q0f16-MLC';
export const THINKING_LOCAL_CHAT_MODEL = 'Qwen3-0.6B-q4f16_1-MLC';

/** WebLLM 0.2.89 预置模型按首次加载的文件体积排序，单位为十进制 MB。 */
export const LOCAL_CHAT_MODELS = [
  { id: 'LFM2.5-350M-q4f16_1-MLC', name: 'LFM2.5 350M', downloadMB: 210.4 },
  { id: 'SmolLM2-360M-Instruct-q4f16_1-MLC', name: 'SmolLM2 360M', downloadMB: 212.5 },
  { id: DEFAULT_LOCAL_CHAT_MODEL, name: 'SmolLM2 135M', downloadMB: 277.5 },
  { id: THINKING_LOCAL_CHAT_MODEL, name: 'Qwen3 0.6B', downloadMB: 353.5 }
] as const;

export type LocalChatModelId = (typeof LOCAL_CHAT_MODELS)[number]['id'];
