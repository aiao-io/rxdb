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
    async sample({ page, panel, rows, run }) {
      await panel.locator('.terminal-remote-screen').evaluate((screen, alphabet) => {
        const browserKeyAt = new Map();
        const keyAt = new Map();
        const commandAt = new Map();
        const clock = () => performance.timeOrigin + performance.now();
        screen.addEventListener(
          'keydown',
          event => {
            if (event.key.length === 1 && alphabet.includes(event.key) && !browserKeyAt.has(event.key)) {
              browserKeyAt.set(event.key, clock());
            }
          },
          true
        );
        screen.addEventListener('aiao-terminal-rendered', () => {
          const at = clock();
          const text = screen.querySelector('.xterm-rows')?.textContent ?? '';
          const matched = /LATENCY-KEY:([\da-z]*)/u.exec(text)?.[1] ?? '';
          if (alphabet.startsWith(matched)) for (const key of matched) if (!keyAt.has(key)) keyAt.set(key, at);
          for (const [, id] of text.matchAll(/LATENCY-OUT-(\d{2})/gu)) if (!commandAt.has(id)) commandAt.set(id, at);
        });
        window.shellLatency = () => ({ keys: [...keyAt], output: [...commandAt], keydown: [...browserKeyAt] });
        window.startShellKeyLatency = () => browserKeyAt.clear();
      }, keys);
      await run(
        'stty -icanon echo; printf "\\nLATENCY-KEY:"; dd bs=1 count=30 of=/dev/null 2>/dev/null; ' +
          'stty icanon -echo; i=0; while [ "$i" -lt 30 ]; do printf "LATENCY-OUT-%02d\\n" "$i"; i=$((i+1)); sleep 0.04; done'
      );
      await expect(rows).toContainText('LATENCY-KEY:');
      await page.evaluate(() => window.startShellKeyLatency());
      recordKeys = true;
      let prefix = '';
      for (const key of keys) {
        await page.keyboard.press(key);
        prefix += key;
        await expect(rows).toContainText(`LATENCY-KEY:${prefix}`);
      }
      recordKeys = false;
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
      const keyMs = durations(new Map(rendered.keydown), rendered.keys);
      const gatewayKeyMs = durations(inputAt, rendered.keys);
      const outputMs = durations(outputAt, rendered.output);
      const p95 = values => values.toSorted((a, b) => a - b)[28];
      const result = { keyMs, gatewayKeyMs, outputMs, p95Ms: { key: p95(keyMs), output: p95(outputMs) } };
      assert([...keyMs, ...gatewayKeyMs, ...outputMs].every(ms => ms >= 0));
      assert(
        Object.values(result.p95Ms).every(ms => ms <= 200),
        JSON.stringify(result)
      );
      return result;
    }
  };
}
