import { createHash } from 'node:crypto';

export function expectedIndexDigest(value) {
  if (value === undefined) return;
  if (typeof value !== 'string' || !/^[a-f0-9]{64}$/iu.test(value)) {
    throw new Error('--expected-index-sha256 must be a hexadecimal SHA-256 digest.');
  }
  return value.toLowerCase();
}

export function entrypointProblems(entry, expected) {
  const problems = [];
  if (entry.status !== 200) problems.push(`Entry returned HTTP ${entry.status}, expected 200.`);
  if (entry.redirected) problems.push('Entry redirected.');
  if (entry.actualOrigin !== entry.requestedOrigin) {
    problems.push(`Entry origin ${entry.actualOrigin} does not match ${entry.requestedOrigin}.`);
  }
  if (expected && entry.indexSha256 !== expected) {
    problems.push(`Entry SHA-256 ${entry.indexSha256} does not match ${expected}.`);
  }
  return problems;
}

/** 记录浏览器真正导航到的入口，不用另一组 HTTP 请求代替浏览器响应。 */
export async function observeEntrypoint(page, requestedOrigin, response, expected) {
  if (!response) throw new Error(`No main document response from ${requestedOrigin}.`);
  const entry = {
    requestedOrigin,
    actualOrigin: new URL(page.url()).origin,
    redirected: response.request().redirectedFrom() !== null,
    status: response.status(),
    indexSha256: createHash('sha256')
      .update(await response.body())
      .digest('hex')
  };
  return { ...entry, problems: entrypointProblems(entry, expected) };
}
