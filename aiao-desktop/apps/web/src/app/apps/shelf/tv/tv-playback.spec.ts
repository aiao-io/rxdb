import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { connectTvFile, connectTvStream } from './tv-playback';

const hls = vi.hoisted(() => ({
  supported: vi.fn(() => true),
  loadSource: vi.fn(),
  attachMedia: vi.fn(),
  destroy: vi.fn(),
  on: vi.fn<(event: string, listener: (event: string, data: { fatal: boolean }) => void) => void>()
}));

vi.mock('hls.js', () => ({
  default: class {
    static readonly Events = { ERROR: 'hlsError' };
    static readonly isSupported = hls.supported;
    readonly on = hls.on;
    readonly loadSource = hls.loadSource;
    readonly attachMedia = hls.attachMedia;
    readonly destroy = hls.destroy;
  }
}));

const SOURCE = 'https://media.example.test/stream.m3u8';

function fixture(canPlayType: CanPlayTypeResult = '') {
  return Object.assign(new EventTarget(), {
    src: '',
    duration: 100,
    currentTime: 0,
    canPlayType: vi.fn(() => canPlayType),
    removeAttribute: vi.fn(),
    load: vi.fn(),
    play: vi.fn<() => Promise<void>>().mockResolvedValue(undefined)
  });
}

function setup(canPlayType: CanPlayTypeResult = '', position = 0) {
  const player = fixture(canPlayType);
  const onState = vi.fn();
  const dispose = connectTvStream(player as unknown as HTMLVideoElement, SOURCE, onState, position);
  return { player, onState, dispose };
}

describe('TV HLS 播放', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    hls.supported.mockReturnValue(true);
  });

  it('等媒体元数据到达后跳到已保存的播放进度', () => {
    const { player, dispose } = setup('maybe', 32);
    expect(player.currentTime).toBe(0);
    player.dispatchEvent(new Event('loadedmetadata'));
    expect(player.currentTime).toBe(32);
    dispose();
  });

  it('使用原生 HLS，收到可播放事件才进入就绪状态，结束时释放媒体', () => {
    const { player, onState, dispose } = setup('maybe');
    expect(player.src).toBe(SOURCE);
    expect(player.play).toHaveBeenCalledOnce();
    expect(onState).not.toHaveBeenCalled();

    player.dispatchEvent(new Event('canplay'));
    expect(onState).toHaveBeenCalledExactlyOnceWith('ready');

    dispose();
    player.dispatchEvent(new Event('error'));
    dispose();
    expect(onState).toHaveBeenCalledTimes(1);
    expect(player.removeAttribute).toHaveBeenCalledExactlyOnceWith('src');
    expect(player.load).toHaveBeenCalledOnce();
    expect(hls.loadSource).not.toHaveBeenCalled();
  });

  it('在原生解码出错后释放媒体并报告失败', () => {
    const { player, onState } = setup('maybe');
    player.dispatchEvent(new Event('error'));
    player.dispatchEvent(new Event('canplay'));
    expect(onState).toHaveBeenCalledExactlyOnceWith('failed');
    expect(player.load).toHaveBeenCalledOnce();
  });

  it('为支持 MSE 的浏览器按需加载 HLS 并处理致命错误', async () => {
    const { player, onState, dispose } = setup();
    await vi.dynamicImportSettled();
    expect(hls.loadSource).toHaveBeenCalledExactlyOnceWith(SOURCE);
    expect(hls.attachMedia).toHaveBeenCalledExactlyOnceWith(player);
    expect(player.play).toHaveBeenCalledOnce();
    const onError = hls.on.mock.calls[0][1];

    onError('hlsError', { fatal: false });
    expect(onState).not.toHaveBeenCalled();
    player.dispatchEvent(new Event('canplay'));
    expect(onState).toHaveBeenLastCalledWith('ready');

    onError('hlsError', { fatal: true });
    onError('hlsError', { fatal: true });
    dispose();
    expect(onState.mock.calls).toEqual([['ready'], ['failed']]);
    expect(hls.destroy).toHaveBeenCalledOnce();
  });

  it('对没有原生 HLS 与 MSE 支持的浏览器报告不可播放', async () => {
    hls.supported.mockReturnValue(false);
    const { onState, player } = setup();
    await vi.dynamicImportSettled();
    expect(onState).toHaveBeenCalledExactlyOnceWith('unsupported');
    expect(hls.loadSource).not.toHaveBeenCalled();
    expect(player.play).not.toHaveBeenCalled();
  });

  it('换台或关窗后忽略播放器模块的迟到结果', async () => {
    const { onState, dispose } = setup();
    dispose();
    await vi.dynamicImportSettled();
    expect(hls.loadSource).not.toHaveBeenCalled();
    expect(onState).not.toHaveBeenCalled();
  });

  it('浏览器要求手动播放时保留现有媒体', async () => {
    const { player, onState, dispose } = setup();
    player.play.mockRejectedValueOnce(new Error('NotAllowedError'));
    await vi.dynamicImportSettled();
    player.dispatchEvent(new Event('canplay'));

    expect(onState).toHaveBeenCalledExactlyOnceWith('ready');
    expect(hls.destroy).not.toHaveBeenCalled();
    dispose();
    expect(hls.destroy).toHaveBeenCalledOnce();
  });
});

describe('TV 本地播放', () => {
  afterEach(() => vi.restoreAllMocks());

  it('从磁盘字节生成视频，返回资料库时释放对象 URL', async () => {
    const player = fixture();
    const onState = vi.fn();
    const revoke = vi.spyOn(URL, 'revokeObjectURL');
    const bytes = Promise.resolve(new Uint8Array([1, 2, 3]));
    const close = connectTvFile(player as unknown as HTMLVideoElement, bytes, 'video/mp4', onState);
    await vi.waitFor(() => expect(player.src).toMatch(/^blob:/));
    player.dispatchEvent(new Event('canplay'));
    expect(onState).toHaveBeenCalledExactlyOnceWith('ready');
    expect(player.play).toHaveBeenCalledOnce();
    close();
    close();
    expect(revoke).toHaveBeenCalledExactlyOnceWith(player.src);
    expect(player.load).toHaveBeenCalledOnce();
  });

  it('关闭播放器后丢弃尚未读出的文件', async () => {
    const player = fixture();
    const onState = vi.fn();
    const bytes = Promise.withResolvers<Uint8Array>();
    const close = connectTvFile(player as unknown as HTMLVideoElement, bytes.promise, 'video/mp4', onState);
    close();
    bytes.resolve(new Uint8Array([1]));
    await bytes.promise;
    expect(player.src).toBe('');
    expect(onState).not.toHaveBeenCalled();
  });

  it('磁盘读取失败时报告错误', async () => {
    const player = fixture();
    const onState = vi.fn();
    const bytes = Promise.reject(new Error('File missing'));
    connectTvFile(player as unknown as HTMLVideoElement, bytes, 'video/mp4', onState);
    await vi.waitFor(() => expect(onState).toHaveBeenCalledExactlyOnceWith('failed'));
    expect(player.play).not.toHaveBeenCalled();
  });
});
