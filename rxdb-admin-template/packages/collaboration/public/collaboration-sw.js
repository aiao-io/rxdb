const CACHE = 'admin-collaboration-shell-v1';
const shell = new URL('/collaboration', self.location.origin).href;
const asset = url =>
  url.origin === self.location.origin &&
  !url.pathname.startsWith('/collaboration-api') &&
  /\.(js|css|woff2?|wasm|ico)$/.test(url.pathname) &&
  !url.search;
self.addEventListener('install', event => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});
/** 只信任带字符串 url 的同源客户端；MessagePort、ServiceWorker 等来源没有 url，一律忽略。 */
const fromOwnOrigin = source => {
  if (!source || typeof source.url !== 'string') return false;
  try {
    return new URL(source.url).origin === self.location.origin;
  } catch {
    return false;
  }
};
self.addEventListener('message', event => {
  if (event.origin !== self.location.origin || event.data?.type !== 'cache-shell' || !fromOwnOrigin(event.source))
    return;
  event.waitUntil(
    (async () => {
      try {
        // 解析放在 try 内：无法解析的条目（如 'http://'）也应答失败，页面不必等到超时
        const urls =
          Array.isArray(event.data.urls) ?
            event.data.urls
              .filter(value => typeof value === 'string')
              .map(value => new URL(value, self.location.origin))
              .filter(asset)
              .map(url => url.href)
          : [];
        const cache = await caches.open(CACHE);
        await cache.addAll([...new Set([shell, ...urls])]);
        event.ports[0]?.postMessage({ ok: true });
      } catch {
        event.ports[0]?.postMessage({ ok: false });
      }
    })()
  );
});
/**
 * 网络优先：只有网络失败才回放缓存。写缓存是附带动作，交给 waitUntil 在后台完成——
 * 打不开缓存或写入失败（如配额超限）不能把已经成功的网络响应变成错误。
 */
async function networkFirst(event, key) {
  let response;
  try {
    response = await fetch(event.request);
  } catch (error) {
    const cached = await (await caches.open(CACHE)).match(key);
    if (cached) return cached;
    throw error;
  }
  if (response.ok) {
    // 先同步克隆：页面开始读取响应体后再克隆会失败
    const copy = response.clone();
    event.waitUntil(caches.open(CACHE).then(cache => cache.put(key, copy)));
  }
  return response;
}
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  const navigation =
    event.request.mode === 'navigate' && url.origin === self.location.origin && url.pathname === '/collaboration';
  if (!navigation && !asset(url)) return;
  event.respondWith(networkFirst(event, navigation ? shell : event.request));
});
