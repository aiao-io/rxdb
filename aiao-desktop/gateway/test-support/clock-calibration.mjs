/** 远端减本地的校时区间。网关记录的瞬间落在浏览器这一请求的发出和收到之间。 */
export function clockOffsetBounds(samples) {
  if (!samples.length) throw new Error('Missing gateway clock samples');
  let lowerMs = -Infinity;
  let upperMs = Infinity;
  for (const { sentAt, receivedAt, gatewayTime } of samples) {
    if (![sentAt, receivedAt, gatewayTime].every(Number.isSafeInteger) || receivedAt < sentAt)
      throw new Error('Invalid gateway clock sample');
    lowerMs = Math.max(lowerMs, gatewayTime - receivedAt - 1);
    upperMs = Math.min(upperMs, gatewayTime - sentAt + 1);
  }
  if (lowerMs > upperMs) throw new Error('Inconsistent gateway clock offset');
  return { lowerMs, upperMs };
}

export function conservativeLatency(gatewayStart, browserEnd, bounds) {
  return browserEnd - gatewayStart + bounds.upperMs;
}

export function sampleGatewayClock(page, url, token) {
  return page.evaluate(
    async ({ url, token }) => {
      const samples = [];
      for (let index = 0; index < 8; index++) {
        const sentAt = Date.now();
        const response = await fetch(`${url}/session`, {
          cache: 'no-store',
          redirect: 'error',
          headers: { Authorization: `Bearer ${token}` }
        });
        const receivedAt = Date.now();
        const timestamp = response.headers.get('aiao-gateway-time');
        if (response.status !== 200 || !timestamp) throw new Error('Gateway session clock probe failed');
        samples.push({ sentAt, receivedAt, gatewayTime: Number(timestamp) });
      }
      return samples;
    },
    { url, token }
  );
}
