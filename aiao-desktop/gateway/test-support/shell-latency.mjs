import assert from 'node:assert/strict';
import { Transform } from 'node:stream';
import { expect } from 'playwright/test';

const keys = 'abcdefghijklmnopqrstuvwxyz0123';
const clock = () => performance.timeOrigin + performance.now();

export function measurePty(runtime) {
  const inputAt = new Map();
  const outputAt = new Map();
  let recordKeys = false;
  return {
    runtime: {
      async open(size) {
        const shell = await runtime.open(size);
        let tail = '';
        const output = shell.output.pipe(
          new Transform({
            transform(bytes, _encoding, callback) {
              const at = clock();
              const text = tail + bytes.toString('ascii');
              for (const [, index] of text.matchAll(/LATENCY-OUT-(\d{2})(?=\r?\n)/gu)) {
                if (!outputAt.has(index)) outputAt.set(index, at);
              }
              tail = text.slice(-24);
              callback(null, bytes);
            }
          })
        );
        return {
          ...shell,
          output,
          write(data) {
            if (recordKeys && data.length === 1 && keys.includes(data)) inputAt.set(data, clock());
            return shell.write(data);
          }
        };
      }
    },
    async sample({ page, rows, input, run }) {
      await rows.evaluate((element, alphabet) => {
        const keyAt = new Map();
        const commandAt = new Map();
        const observer = new MutationObserver(() => {
          const text = element.textContent ?? '';
          const matched = /LATENCY-KEY:([\da-z]*)/u.exec(text)?.[1] ?? '';
          const prefix = alphabet.slice(0, matched.length);
          const outputs = Array.from(text.matchAll(/LATENCY-OUT-(\d{2})/gu), match => match[1]);
          requestAnimationFrame(() => {
            const at = performance.timeOrigin + performance.now();
            if (matched === prefix) for (const key of matched) if (!keyAt.has(key)) keyAt.set(key, at);
            for (const index of outputs) if (!commandAt.has(index)) commandAt.set(index, at);
          });
        });
        observer.observe(element, { subtree: true, childList: true, characterData: true });
        window.shellLatency = () => ({ keys: [...keyAt], output: [...commandAt] });
      }, keys);
      await run('stty -icanon echo; printf "\\nLATENCY-KEY:"; cat > /dev/null');
      await expect(rows).toContainText('LATENCY-KEY:');
      recordKeys = true;
      let prefix = '';
      for (const key of keys) {
        await page.keyboard.press(key);
        prefix += key;
        await expect(rows).toContainText(`LATENCY-KEY:${prefix}`);
      }
      recordKeys = false;
      await input.press('Control+c');
      await run('stty icanon -echo');
      await run('i=0; while [ "$i" -lt 30 ]; do printf "LATENCY-OUT-%02d\\n" "$i"; i=$((i+1)); sleep 0.04; done');
      await expect(rows).toContainText('LATENCY-OUT-29');
      await expect
        .poll(async () => {
          const rendered = await page.evaluate(() => window.shellLatency());
          return [rendered.keys.length, rendered.output.length];
        })
        .toEqual([30, 30]);
      const rendered = await page.evaluate(() => window.shellLatency());
      const durations = (started, shown) =>
        shown.map(([id, renderedAt]) => {
          assert(started.has(id));
          return Math.round((renderedAt - started.get(id)) * 100) / 100;
        });
      const keyMs = durations(inputAt, rendered.keys);
      const outputMs = durations(outputAt, rendered.output);
      const p95 = values => values.toSorted((a, b) => a - b)[28];
      const result = { keyMs, outputMs, p95Ms: { key: p95(keyMs), output: p95(outputMs) } };
      assert(keyMs.every(ms => ms >= 0));
      assert(outputMs.every(ms => ms >= 0));
      assert(result.p95Ms.key <= 200 && result.p95Ms.output <= 200, JSON.stringify(result));
      return result;
    }
  };
}
