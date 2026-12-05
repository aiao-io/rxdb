import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

const digest = value => createHash('sha256').update(value).digest();

function credential(now, lifetime) {
  const value = randomBytes(32).toString('base64url');
  return { value, record: { digest: digest(value), expires: now + lifetime } };
}

function matches(record, candidate, now) {
  return (
    record !== null &&
    now < record.expires &&
    typeof candidate === 'string' &&
    candidate.length === 43 &&
    timingSafeEqual(record.digest, digest(candidate))
  );
}

/** 本机单用户配对；配对码只由本机操作者签发，不经网络提供。 */
export function createPairing(origin, now = Date.now) {
  const url = new URL(origin);
  if (!['https:', 'http:'].includes(url.protocol) || url.origin !== origin)
    throw new Error('Expected an exact HTTP origin');
  let pending = null;
  let session = null;
  let revoked = new AbortController();
  return {
    issue() {
      const code = credential(now(), 60_000);
      pending = code.record;
      return code.value;
    },
    exchange(source, candidate) {
      if (source !== origin || !matches(pending, candidate, now())) return null;
      pending = null;
      const token = credential(now(), 3_600_000);
      revoked.abort();
      revoked = new AbortController();
      session = token.record;
      return token.value;
    },
    accepts(source, token) {
      return source === origin && matches(session, token, now());
    },
    lease(source, token) {
      if (source !== origin || !matches(session, token, now())) return null;
      return AbortSignal.any([revoked.signal, AbortSignal.timeout(Math.max(0, session.expires - now()))]);
    },
    revoke() {
      revoked.abort();
      pending = null;
      session = null;
    }
  };
}
