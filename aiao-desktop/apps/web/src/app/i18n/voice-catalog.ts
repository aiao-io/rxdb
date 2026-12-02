import { featureCatalog } from './feature-catalog';

export const VOICE_EN = {
  'voice.heading': 'Record a voice memo',
  'voice.scope':
    'Recording requests your microphone only when you press Record. Clips stop after five minutes or when hidden. Save to Music on this desktop; nothing is uploaded.',
  'voice.record': 'Record',
  'voice.recording': 'Recording from microphone',
  'voice.requesting': 'Waiting for microphone permission…',
  'voice.cancel': 'Cancel request',
  'voice.stop': 'Stop recording',
  'voice.stopping': 'Finishing recording…',
  'voice.name': 'Recording name',
  'voice.save': 'Save recording',
  'voice.discard': 'Discard recording',
  'voice.noResults': 'No matching recordings',
  'voice.sample': 'Sample listing',
  'voice.noSampleAudio': 'This older listing has no audio file.',
  'voice.denied':
    'Microphone access was denied. Allow microphone access in the browser’s site settings, then try again.',
  'voice.unavailable': 'Recording is unavailable in this browser or context. Use a supported browser on a secure site.',
  'voice.failed': 'Recording failed. Check the input device and try again.',
  'voice.empty': 'No audio was captured. Try recording again.',
  'voice.limit': 'Recording exceeded 32 MiB. Try a shorter clip.',
  'voice.closeFirst': 'Save or discard this recording before closing.',
  'voice.badName': 'Choose a filename without a leading dot or path separators.',
  'voice.defaultName': 'Recording',
  'voice.decode': 'This audio cannot be played. Check the file, encoding and 32 MiB size limit.'
};

export const VOICE_ZH = {
  'voice.heading': '录制语音备忘录',
  'voice.scope':
    '按下录音才会请求麦克风。每段最多五分钟，隐藏窗口或切换标签页时停止。录音保存到本桌面的音乐文件夹，不会上传。',
  'voice.record': '录音',
  'voice.recording': '正在使用麦克风录音',
  'voice.requesting': '等待麦克风授权…',
  'voice.cancel': '取消请求',
  'voice.stop': '停止录音',
  'voice.stopping': '正在结束录音…',
  'voice.name': '录音名称',
  'voice.save': '保存录音',
  'voice.discard': '丢弃录音',
  'voice.noResults': '没有匹配的录音',
  'voice.sample': '样例记录',
  'voice.noSampleAudio': '这条旧记录没有音频文件。',
  'voice.denied': '麦克风访问被拒绝。请在浏览器站点设置中允许麦克风后重试。',
  'voice.unavailable': '当前浏览器或页面无法录音，请在安全来源使用支持的浏览器。',
  'voice.failed': '录音失败，请检查输入设备后重试。',
  'voice.empty': '没有采集到音频，请重新录音。',
  'voice.limit': '录音超过 32 MiB，请缩短录制时间。',
  'voice.closeFirst': '关闭前请保存或丢弃录音。',
  'voice.badName': '文件名不能以点开头，也不能含路径分隔符。',
  'voice.defaultName': '录音',
  'voice.decode': '无法播放音频，请检查文件、编码与 32 MiB 大小限制。'
} satisfies Record<keyof typeof VOICE_EN, string>;

export const useVoiceI18n = featureCatalog(VOICE_EN, VOICE_ZH);
