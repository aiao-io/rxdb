import { featureCatalog } from './feature-catalog';

export const VOICE_EN = {
  'voice.all': 'All Recordings',
  'voice.select': 'Select a recording',
  'voice.heading': 'New Recording',
  'voice.scope':
    'Record up to five minutes. Hiding the window stops recording. Saved recordings stay in Music on this desktop.',
  'voice.record': 'Record',
  'voice.recording': 'Recording from microphone',
  'voice.requesting': 'Waiting for microphone permission…',
  'voice.cancel': 'Cancel request',
  'voice.stop': 'Stop recording',
  'voice.stopping': 'Finishing recording…',
  'voice.name': 'Recording name',
  'voice.preview': 'Preview recording',
  'voice.save': 'Save recording',
  'voice.discard': 'Discard recording',
  'voice.noResults': 'No matching recordings',
  'voice.sample': 'Sample listing',
  'voice.noSampleAudio': 'This older listing has no audio file.',
  'voice.denied':
    'Microphone access was denied. Allow microphone access in the browser’s site settings, then try again.',
  'voice.nativeDenied':
    'Microphone access was denied. Allow Aiao Desktop to use the microphone in system privacy settings, then try again.',
  'voice.unavailable': 'Recording is unavailable in this browser or context. Use a supported browser on a secure site.',
  'voice.nativeUnavailable': 'This installation cannot access the microphone. Update Aiao Desktop and reopen it.',
  'voice.noInput': 'No microphone was found. Connect an input device and try again.',
  'voice.deviceBusy': 'Could not open the microphone. Check your input device and close any apps using it.',
  'voice.failed': 'Recording failed. Check the input device and try again.',
  'voice.empty': 'No audio was captured. Try recording again.',
  'voice.limit': 'Recording exceeded 32 MiB. Try a shorter clip.',
  'voice.closeFirst': 'Save or discard this recording before closing.',
  'voice.badName': 'Choose a filename without a leading dot or path separators.',
  'voice.defaultName': 'Recording',
  'voice.decode': 'This audio cannot be played. Check the file, encoding and 32 MiB size limit.'
};

export const VOICE_ZH = {
  'voice.all': '所有录音',
  'voice.select': '选择一条录音',
  'voice.heading': '新录音',
  'voice.scope': '每段最多录制五分钟，窗口隐藏时停止。录音保存在本机的「音乐」文件夹。',
  'voice.record': '录音',
  'voice.recording': '正在使用麦克风录音',
  'voice.requesting': '等待麦克风授权…',
  'voice.cancel': '取消请求',
  'voice.stop': '停止录音',
  'voice.stopping': '正在结束录音…',
  'voice.name': '录音名称',
  'voice.preview': '试听录音',
  'voice.save': '保存录音',
  'voice.discard': '丢弃录音',
  'voice.noResults': '没有匹配的录音',
  'voice.sample': '样例记录',
  'voice.noSampleAudio': '这条旧记录没有音频文件。',
  'voice.denied': '麦克风访问被拒绝。请在浏览器站点设置中允许麦克风后重试。',
  'voice.nativeDenied': '麦克风访问被拒绝。请在系统隐私设置的「麦克风」中允许 Aiao Desktop 后重试。',
  'voice.unavailable': '当前浏览器或页面无法录音，请在安全来源使用支持的浏览器。',
  'voice.nativeUnavailable': '此安装版本无法访问麦克风。请更新 Aiao Desktop 后重新打开。',
  'voice.noInput': '未找到麦克风。请连接输入设备后重试。',
  'voice.deviceBusy': '无法打开麦克风。请检查输入设备，并关闭使用麦克风的其他应用后重试。',
  'voice.failed': '录音失败，请检查输入设备后重试。',
  'voice.empty': '没有采集到音频，请重新录音。',
  'voice.limit': '录音超过 32 MiB，请缩短录制时间。',
  'voice.closeFirst': '关闭前请保存或丢弃录音。',
  'voice.badName': '文件名不能以点开头，也不能含路径分隔符。',
  'voice.defaultName': '录音',
  'voice.decode': '无法播放音频，请检查文件、编码与 32 MiB 大小限制。'
} satisfies Record<keyof typeof VOICE_EN, string>;

export const useVoiceI18n = featureCatalog(VOICE_EN, VOICE_ZH);
