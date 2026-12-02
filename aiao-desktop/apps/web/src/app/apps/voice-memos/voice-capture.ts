import { signal } from '@angular/core';

const FORMATS = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus'];
const stopTracks = (stream: MediaStream): void => stream.getTracks().forEach(track => track.stop());
export const MAX_AUDIO_BYTES = 32 * 1024 * 1024;
type Stage = 'idle' | 'requesting' | 'recording' | 'stopping' | 'draft';
export type CaptureError = 'denied' | 'unavailable' | 'failed' | 'empty' | 'limit';

/** 一次显式授权只拥有一个流。授权返回太晚、取消、失败与窗口销毁都必须释放设备。 */
export class VoiceCapture {
  private lifetime?: AbortController;
  private recorder?: MediaRecorder;
  readonly stage = signal<Stage>('idle');
  readonly draft = signal<Blob | null>(null);
  readonly seconds = signal(0);
  readonly error = signal<CaptureError | null>(null);

  async start(): Promise<void> {
    if (this.stage() !== 'idle') return;
    this.error.set(null);
    const mime = globalThis.MediaRecorder && FORMATS.find(type => MediaRecorder.isTypeSupported(type));
    if (!mime || !navigator.mediaDevices?.getUserMedia) return this.fail('unavailable');
    const life = new AbortController();
    this.lifetime = life;
    this.stage.set('requesting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      if (life.signal.aborted) return stopTracks(stream);
      life.signal.addEventListener('abort', () => stopTracks(stream), { once: true });
      this.record(stream, mime, life.signal);
    } catch (error) {
      if (life.signal.aborted) return;
      this.fail(error instanceof DOMException && error.name === 'NotAllowedError' ? 'denied' : 'failed');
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
    this.lifetime?.abort();
    this.lifetime = undefined;
    this.recorder = undefined;
    this.draft.set(null);
    this.error.set(null);
    this.stage.set('idle');
  }

  private record(stream: MediaStream, mimeType: string, signal: AbortSignal): void {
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
        this.discard();
        this.draft.set(new Blob(chunks, { type: recorder.mimeType }));
        this.stage.set('draft');
      },
      { signal }
    );
    recorder.start(500);
    const start = Date.now();
    this.seconds.set(0);
    this.stage.set('recording');
    const tick = setInterval(() => this.seconds.set(Math.floor((Date.now() - start) / 1000)), 250);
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
