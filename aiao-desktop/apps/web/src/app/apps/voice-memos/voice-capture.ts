import { signal } from '@angular/core';

const FORMATS = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'];
const stopTracks = (stream: MediaStream): void => stream.getTracks().forEach(track => track.stop());
const QUIET: readonly number[] = Array<number>(64).fill(0);
export const MAX_AUDIO_BYTES = 32 * 1024 * 1024;
type Stage = 'idle' | 'requesting' | 'recording' | 'stopping' | 'draft';
export type CaptureError = 'denied' | 'unavailable' | 'noInput' | 'deviceBusy' | 'failed' | 'empty' | 'limit';

function captureError(error: unknown): CaptureError {
  if (!(error instanceof DOMException)) return 'failed';
  switch (error.name) {
    case 'NotAllowedError':
      return 'denied';
    case 'NotFoundError':
      return 'noInput';
    case 'NotReadableError':
      return 'deviceBusy';
    default:
      return 'failed';
  }
}

function openMeter(signal: AbortSignal): AudioContext | undefined {
  if (typeof AudioContext !== 'function') return;
  try {
    const context = new AudioContext();
    signal.addEventListener('abort', () => void context.close().catch(() => undefined), { once: true });
    void context.resume().catch(() => undefined);
    return context;
  } catch {
    return undefined;
  }
}

function measureInput(context: AudioContext, stream: MediaStream): (() => number) | undefined {
  try {
    const analyser = context.createAnalyser();
    analyser.fftSize = 1024;
    context.createMediaStreamSource(stream).connect(analyser);
    const samples = new Float32Array(analyser.fftSize);
    return () => {
      analyser.getFloatTimeDomainData(samples);
      const power = samples.reduce((sum, value) => sum + value * value, 0) / samples.length;
      return Math.min(100, Math.sqrt(power) * 260);
    };
  } catch {
    return undefined;
  }
}

/** 一次显式授权只拥有一个流。授权返回太晚、取消、失败与窗口销毁都必须释放设备。 */
export class VoiceCapture {
  private lifetime?: AbortController;
  private recorder?: MediaRecorder;
  readonly stage = signal<Stage>('idle');
  readonly draft = signal<Blob | null>(null);
  readonly seconds = signal(0);
  readonly levels = signal(QUIET);
  readonly error = signal<CaptureError | null>(null);

  async start(): Promise<void> {
    if (this.stage() !== 'idle') return;
    this.error.set(null);
    const mime = globalThis.MediaRecorder && FORMATS.find(type => MediaRecorder.isTypeSupported(type));
    if (!mime || !navigator.mediaDevices?.getUserMedia) return this.fail('unavailable');
    const life = new AbortController();
    this.lifetime = life;
    this.stage.set('requesting');
    // 在点击动作内启用电平采样，授权对话框返回后可能已失去播放激活状态。
    const meter = openMeter(life.signal);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      if (life.signal.aborted) return stopTracks(stream);
      life.signal.addEventListener('abort', () => stopTracks(stream), { once: true });
      this.record(stream, mime, life.signal, meter && measureInput(meter, stream));
    } catch (error) {
      if (life.signal.aborted) return;
      this.fail(captureError(error));
    }
  }

  stop(): void {
    if (this.stage() !== 'recording') return;
    this.stage.set('stopping');
    try {
      if (this.recorder?.state === 'recording') this.recorder.stop();
    } catch {
      this.fail('failed');
    }
  }

  discard(): void {
    this.release();
    this.draft.set(null);
    this.seconds.set(0);
    this.levels.set(QUIET);
    this.error.set(null);
    this.stage.set('idle');
  }

  private release(): void {
    this.lifetime?.abort();
    this.lifetime = undefined;
    this.recorder = undefined;
  }

  private record(stream: MediaStream, mimeType: string, signal: AbortSignal, measure?: () => number): void {
    const recorder = new MediaRecorder(stream, { mimeType });
    this.recorder = recorder;
    const chunks: Blob[] = [];
    let bytes = 0;
    recorder.addEventListener(
      'dataavailable',
      event => {
        bytes += event.data.size;
        if (bytes > MAX_AUDIO_BYTES) return this.fail('limit');
        if (event.data.size) chunks.push(event.data);
      },
      { signal }
    );
    recorder.addEventListener('error', () => this.fail('failed'), { signal });
    recorder.addEventListener(
      'stop',
      () => {
        if (!bytes) return this.fail('empty');
        this.release();
        this.draft.set(new Blob(chunks, { type: recorder.mimeType }));
        this.stage.set('draft');
      },
      { signal }
    );
    recorder.start(500);
    const start = performance.now();
    this.stage.set('recording');
    const tick = setInterval(() => {
      this.seconds.set(Math.floor((performance.now() - start) / 1000));
      if (measure) this.levels.update(levels => [...levels.slice(1), measure()]);
    }, 100);
    const limit = setTimeout(() => this.stop(), 300_000);
    signal.addEventListener(
      'abort',
      () => {
        clearInterval(tick);
        clearTimeout(limit);
      },
      { once: true }
    );
  }

  private fail(reason: CaptureError): void {
    this.discard();
    this.error.set(reason);
  }
}
