export type TvPlaybackState = 'ready' | 'failed' | 'unsupported';

/** 连接单个 HLS 源，返回切换频道或销毁播放器时调用的清理函数。 */
export function connectTvStream(
  player: HTMLVideoElement,
  url: string,
  setState: (state: TvPlaybackState) => void,
  position = 0
): () => void {
  const controller = new AbortController();
  const { signal } = controller;
  let hls: import('hls.js').default | undefined;

  function dispose(): void {
    if (signal.aborted) return;
    controller.abort();
    if (hls) {
      hls.destroy();
    } else if (player.src) {
      player.removeAttribute('src');
      player.load();
    }
  }

  function fail(state: 'failed' | 'unsupported'): void {
    if (signal.aborted) return;
    dispose();
    setState(state);
  }

  const play = () => void player.play().catch(() => undefined);
  player.addEventListener(
    'loadedmetadata',
    () => {
      if (position > 0 && position < player.duration) player.currentTime = position;
    },
    { signal, once: true }
  );
  player.addEventListener('canplay', () => setState('ready'), { signal, once: true });
  player.addEventListener('error', () => fail('failed'), { signal, once: true });

  if (player.canPlayType('application/vnd.apple.mpegurl')) {
    player.src = url;
    play();
    return dispose;
  }

  void import('hls.js')
    .then(({ default: Hls }) => {
      if (signal.aborted) return;
      if (!Hls.isSupported()) return fail('unsupported');
      hls = new Hls({ startPosition: position || -1 });
      hls.on(Hls.Events.ERROR, (_event, { fatal }) => {
        if (fatal) fail('failed');
      });
      hls.loadSource(url);
      hls.attachMedia(player);
      play();
    })
    .catch(() => fail('failed'));

  return dispose;
}
