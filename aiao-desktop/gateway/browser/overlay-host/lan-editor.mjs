import { createHash, randomUUID } from 'node:crypto';
import { expect } from 'playwright/test';
import { clockOffsetBounds } from '../../test-support/clock-calibration.mjs';
import { latencySamples, p95 } from '../lan-support.mjs';

export const EDITOR_SEND_EVENT = 'overlay-host-change-sent';
export const EDITOR_THRESHOLD_MS = 500;

export function gitBlobIds(text) {
  const bytes = Buffer.from(text, 'utf8');
  return ['sha1', 'sha256'].map(algorithm =>
    createHash(algorithm).update(`blob ${bytes.length}\0`).update(bytes).digest('hex')
  );
}

export function editorLatency({ starts, rendered, beforeClock, afterClock }) {
  const ids = new Map(rendered.flatMap(({ id, oids }) => oids.map(oid => [oid, id])));
  const selected = starts.filter(event => ids.has(event.oid));
  const beforeBounds = clockOffsetBounds(beforeClock);
  const afterBounds = clockOffsetBounds(afterClock);
  clockOffsetBounds([...beforeClock, ...afterClock]);
  const bounds = { upperMs: Math.max(beforeBounds.upperMs, afterBounds.upperMs) };
  const samplesMs = latencySamples(
    selected,
    rendered.map(({ id, at }) => [id, at]),
    bounds,
    event => ids.get(event.oid)
  );
  const editorAt = new Map(rendered.map(({ id, at }) => [id, at]));
  const probes = selected.map(({ oid, at }) => {
    const id = ids.get(oid);
    return { id, gatewayAt: at, editorAt: editorAt.get(id) };
  });
  return {
    beforeClock,
    afterClock,
    beforeBounds,
    afterBounds,
    ...bounds,
    probes,
    samplesMs,
    p95Ms: p95(samplesMs),
    thresholdMs: EDITOR_THRESHOLD_MS
  };
}

async function armEditor(frame, text) {
  await frame.evaluate(expected => {
    window.__lanEditorProbe?.observer.disconnect();
    const check = () => {
      const editor = [...document.querySelectorAll('[data-editor-path="edit.txt"] .cm-content')].find(
        node =>
          node.textContent === expected &&
          node.getClientRects().length &&
          getComputedStyle(node).visibility === 'visible'
      );
      if (!editor) return;
      window.__lanEditorProbe.at = performance.timeOrigin + performance.now();
      window.__lanEditorProbe.observer.disconnect();
    };
    const observer = new MutationObserver(check);
    window.__lanEditorProbe = { observer, at: null };
    observer.observe(document.body, { subtree: true, childList: true, characterData: true });
  }, text);
}

/** 逐次在同一打开的编辑器中观测正文，Playwright 轮询仅负责取回已在页面记录的时间戳。 */
export async function measureLanEditor({ frame, events, sampleClock, edit }) {
  const run = randomUUID();
  const rendered = [];
  const awaited = new Set();
  const starts = () => events[EDITOR_SEND_EVENT];
  const beforeClock = await sampleClock();
  for (let id = 0; id < 30; id++) {
    const text = `LAN editor ${run} ${String(id).padStart(2, '0')}`;
    const oids = gitBlobIds(text);
    oids.forEach(oid => awaited.add(oid));
    await armEditor(frame, text);
    await edit(text);
    const renderedAt = () => frame.evaluate(() => window.__lanEditorProbe.at);
    await expect.poll(renderedAt, { timeout: 20_000, message: '缺少对应版本的编辑器正文刷新' }).not.toBeNull();
    rendered.push({ id, oids, at: await renderedAt() });
    await expect
      .poll(() => starts().filter(event => awaited.has(event.oid)).length, {
        timeout: 5_000,
        message: '缺少网关发送时间戳或收到重复版本'
      })
      .toBe(rendered.length);
  }
  const afterClock = await sampleClock();
  if (events.invalid || events.disconnected) throw new Error('Timestamp stream interrupted or invalid');
  return editorLatency({ starts: starts(), rendered, beforeClock, afterClock });
}
