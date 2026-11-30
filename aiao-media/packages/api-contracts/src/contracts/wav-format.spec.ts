import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { pcmWavDurationMs } from './wav-format';

const fixture = readFileSync(new URL('../../tests/fixtures/minimax-tts.wav', import.meta.url));
const list = fixture.indexOf('LIST');
const data = fixture.indexOf('data');
const aigc = fixture.indexOf('AIGC');

describe('PCM WAV 结果', () => {
  it('跳过带填充的奇数长度块和元数据里的 data 字样，仅统计声音采样', () => {
    const bytes = Buffer.from(fixture);
    bytes.write('JUNK', list);
    bytes.writeUInt32LE(25, list + 4);
    bytes.write('data', list + 8);
    expect(pcmWavDurationMs(bytes)).toBe(847.53125);
  });

  it.each([
    ['末尾元数据块越界', (bytes: Buffer) => bytes.writeUInt32LE(1079, aigc + 4)],
    ['缺少格式块', (bytes: Buffer) => bytes.write('JUNK', 12)],
    ['重复格式块', (bytes: Buffer) => bytes.write('fmt ', list)],
    ['缺少声音数据', (bytes: Buffer) => bytes.write('JUNK', data)],
    ['重复声音数据', (bytes: Buffer) => bytes.write('data', aigc)],
    ['声音采样不完整', (bytes: Buffer) => bytes.writeUInt32LE(54241, data + 4)]
  ] as const)('拒绝%s', (_, corrupt) => {
    const bytes = Buffer.from(fixture);
    corrupt(bytes);
    expect(pcmWavDurationMs(bytes)).toBeNull();
  });
  it('拒绝 RIFF 长度正确但末尾块头被截断的文件', () => {
    const bytes = Buffer.from(fixture.subarray(0, aigc + 4));
    bytes.writeUInt32LE(bytes.length - 8, 4);
    expect(pcmWavDurationMs(bytes)).toBeNull();
  });
});
