import { afterEach, describe, expect, it, vi } from 'vitest';
import { MAX_AUDIO_BYTES, VoiceCapture } from './voice-capture';

afterEach(() => vi.useRealTimers());

function media() {
  const track = { stop: vi.fn() };
  const stream = { getTracks: () => [track] };
  const getUserMedia = vi.fn().mockResolvedValue(stream);
  vi.stubGlobal('navigator', { mediaDevices: { getUserMedia } });
  class Recorder extends EventTarget {
    static latest: Recorder;
    readonly mimeType = 'audio/webm;codecs=opus';
    state = 'inactive';
    constructor() {
      super();
      Recorder.latest = this;
    }
    static isTypeSupported(mime: string): boolean {
      return mime === 'audio/webm;codecs=opus';
    }
    start() {
      this.state = 'recording';
    }
    stop() {
      this.state = 'inactive';
      queueMicrotask(() => this.dispatchEvent(new Event('stop')));
    }
    chunk(text: string) {
      this.dispatchEvent(Object.assign(new Event('dataavailable'), { data: new Blob([text]) }));
    }
  }
  vi.stubGlobal('MediaRecorder', Recorder);
  return { track, stream, getUserMedia, Recorder };
}

describe('本地录音资源生命周期', () => {
  it('缺少录音器时先说明不可用，不请求麦克风', async () => {
    const { getUserMedia } = media();
    vi.stubGlobal('MediaRecorder', undefined);
    const capture = new VoiceCapture();
    await capture.start();
    expect(capture.error()).toBe('unavailable');
    expect(getUserMedia).not.toHaveBeenCalled();
  });
  it('授权请求取消后，即使迟到的流成功也立即释放，不覆盖新状态', async () => {
    const { getUserMedia, stream, track } = media();
    const pending = Promise.withResolvers<typeof stream>();
    getUserMedia.mockReturnValueOnce(pending.promise);
    const capture = new VoiceCapture();
    const run = capture.start();
    capture.discard();
    pending.resolve(stream);
    await run;
    expect(track.stop).toHaveBeenCalledOnce();
    expect(capture.stage()).toBe('idle');
  });
  it('停止后拼接全部分片，释放设备；保留草稿直到显式丢弃', async () => {
    const { Recorder, track, getUserMedia } = media();
    const capture = new VoiceCapture();
    await capture.start();
    await capture.start();
    Recorder.latest.chunk('abc');
    Recorder.latest.chunk('123');
    capture.stop();
    await Promise.resolve();
    expect(getUserMedia).toHaveBeenCalledTimes(1);
    expect(await capture.draft()?.text()).toBe('abc123');
    expect(capture.stage()).toBe('draft');
    expect(track.stop).toHaveBeenCalledOnce();
    capture.discard();
    expect(capture.draft()).toBeNull();
  });
  it('时间到自动停止；空录音和编码故障不生成假文件', async () => {
    vi.useFakeTimers();
    const { Recorder, track } = media();
    const capture = new VoiceCapture();
    await capture.start();
    vi.advanceTimersByTime(5 * 60_000);
    await Promise.resolve();
    expect(capture.error()).toBe('empty');
    await capture.start();
    Recorder.latest.dispatchEvent(new Event('error'));
    expect(capture.error()).toBe('failed');
    expect(capture.draft()).toBeNull();
    expect(track.stop).toHaveBeenCalledTimes(2);
  });
  it('拒绝后可重试；停止编码抛错也释放设备，不挂在 stopping', async () => {
    const { getUserMedia, Recorder, track } = media();
    getUserMedia.mockRejectedValueOnce(new DOMException('Denied', 'NotAllowedError'));
    const capture = new VoiceCapture();
    await capture.start();
    expect(capture.error()).toBe('denied');
    await capture.start();
    vi.spyOn(Recorder.latest, 'stop').mockImplementation(() => {
      throw new Error('encoder failed');
    });
    capture.stop();
    expect(capture.error()).toBe('failed');
    expect(capture.stage()).toBe('idle');
    expect(track.stop).toHaveBeenCalledOnce();
  });
  it('超出大小限制或主动丢弃不会留下任何分片', async () => {
    const { Recorder, track } = media();
    const capture = new VoiceCapture();
    await capture.start();
    Recorder.latest.dispatchEvent(Object.assign(new Event('dataavailable'), { data: { size: MAX_AUDIO_BYTES + 1 } }));
    expect(capture.error()).toBe('limit');
    await capture.start();
    Recorder.latest.chunk('discard');
    capture.discard();
    await Promise.resolve();
    expect(capture.stage()).toBe('idle');
    expect(capture.draft()).toBeNull();
    expect(track.stop).toHaveBeenCalledTimes(2);
  });
});
