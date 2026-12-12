import {
  ASR_AUDIO_MAX_BYTES,
  AUDIO_DURATION_MAX_MS,
  AUDIO_TEXT_MAX_LENGTH,
  AUDIO_WAV_MAX_BYTES,
  MINIMAX_ASR_MAX_DURATION_MS,
  MUSIC_AUDIO_MAX_BYTES,
  MUSIC_DURATION_MAX_MS,
  MUSIC_TEXT_MAX_LENGTH,
  VIDEO_DURATION_MAX_MS,
  VIDEO_MP4_MAX_BYTES,
  VIDEO_TEXT_MAX_LENGTH,
  type MediaCapability,
  type MediaCapabilityOperation
} from '@aiao-media/api-contracts';
import type { EntityFormData, FormFieldConfig } from '@aiao/rxdb-model';

export const operations: Record<MediaCapabilityOperation, string> = {
  'speech-to-text': 'MiniMax 语音转文字',
  'text-to-speech': '文字转语音',
  'text-to-music': '生成音乐',
  'text-to-video': '生成视频'
};

export type CapabilitySummary = MediaCapability & { credentialsConfigured: boolean };

const field = (
  field: string,
  displayName: string,
  type: FormFieldConfig['type'],
  required = true
): FormFieldConfig => ({ field, displayName, type, required });
const languages = field('languages', '语言代码', 'stringArray', false);
const durations = field('durationsSeconds', '可选时长（秒）', 'numberArray');
const parameters: Record<MediaCapabilityOperation, FormFieldConfig[]> = {
  'speech-to-text': [languages],
  'text-to-speech': [{ ...languages, required: true }, field('speeds', '可选语速', 'numberArray')],
  'text-to-music': [
    durations,
    {
      ...field('instrumental', '纯音乐', 'enum'),
      enumValues: ['both', 'yes', 'no'],
      options: { both: { label: '可选' }, yes: { label: '始终开启' }, no: { label: '始终关闭' } }
    }
  ],
  'text-to-video': [
    durations,
    field('ratios', '可选画面比例', 'stringArray'),
    field('resolutions', '可选分辨率', 'stringArray')
  ]
};

export function capabilityFields(operation: MediaCapabilityOperation): FormFieldConfig[] {
  const direction = operation === 'speech-to-text' ? '输入' : '输出';
  return [
    field('label', '显示名称', 'string'),
    field('credits', '每次积分', 'integer'),
    field('maxBytes', direction + '大小上限（字节）', 'integer'),
    field('maxDurationMs', direction + '时长上限（毫秒）', 'integer'),
    ...parameters[operation]
  ];
}

export function capabilityDefaults(operation: MediaCapabilityOperation): EntityFormData {
  const common = { label: operations[operation], credits: 1 };
  switch (operation) {
    case 'speech-to-text':
      return {
        ...common,
        maxBytes: ASR_AUDIO_MAX_BYTES,
        maxDurationMs: MINIMAX_ASR_MAX_DURATION_MS,
        languages: ['zh', 'en']
      };
    case 'text-to-speech':
      return {
        ...common,
        maxBytes: AUDIO_WAV_MAX_BYTES,
        maxDurationMs: AUDIO_DURATION_MAX_MS,
        languages: ['zh-CN'],
        speeds: [1]
      };
    case 'text-to-music':
      return {
        ...common,
        maxBytes: MUSIC_AUDIO_MAX_BYTES,
        maxDurationMs: MUSIC_DURATION_MAX_MS,
        durationsSeconds: [30],
        instrumental: 'both'
      };
    case 'text-to-video':
      return {
        ...common,
        maxBytes: VIDEO_MP4_MAX_BYTES,
        maxDurationMs: VIDEO_DURATION_MAX_MS,
        durationsSeconds: [6],
        ratios: ['16:9'],
        resolutions: ['720p']
      };
  }
}

export function capabilityData(row: CapabilitySummary): EntityFormData {
  const limits = row.operation === 'speech-to-text' ? row.input : row.output;
  const data: EntityFormData = { label: row.label, credits: row.credits, ...limits, ...row.parameters };
  if (row.operation === 'text-to-music') {
    const choices = row.parameters.instrumental;
    data['instrumental'] =
      choices.includes(true) && choices.includes(false) ? 'both'
      : choices[0] ? 'yes'
      : 'no';
  }
  return data;
}

export function capabilityTarget(row: Record<string, unknown> | CapabilitySummary) {
  const { providerInstanceId, providerRevision, modelId, operation } = row;
  return { providerInstanceId, providerRevision, modelId, operation };
}

export function publicFields(
  operation: MediaCapabilityOperation,
  data: EntityFormData,
  voices: { id: string; label: string }[]
) {
  const {
    label,
    credits,
    maxBytes,
    maxDurationMs,
    languages,
    speeds,
    durationsSeconds,
    ratios,
    resolutions,
    instrumental
  } = data;
  const common = { label, credits, operation };
  const wav = { mediaTypes: ['audio/wav'], maxBytes, maxDurationMs };
  switch (operation) {
    case 'speech-to-text':
      return {
        ...common,
        kind: 'audio',
        input: wav,
        parameters: { languages: languages ?? [] },
        output: { mediaTypes: ['application/json'] }
      };
    case 'text-to-speech':
      return {
        ...common,
        kind: 'audio',
        input: { textMaxLength: AUDIO_TEXT_MAX_LENGTH },
        parameters: { languages, speeds, voices },
        output: wav
      };
    case 'text-to-music':
      return {
        ...common,
        kind: 'audio',
        input: { textMaxLength: MUSIC_TEXT_MAX_LENGTH },
        parameters: {
          durationsSeconds,
          instrumental: instrumental === 'both' ? [true, false] : [instrumental === 'yes']
        },
        output: wav
      };
    case 'text-to-video':
      return {
        ...common,
        kind: 'video',
        input: { textMaxLength: VIDEO_TEXT_MAX_LENGTH },
        parameters: { durationsSeconds, ratios, resolutions },
        output: { mediaTypes: ['video/mp4'], maxBytes, maxDurationMs }
      };
  }
}
