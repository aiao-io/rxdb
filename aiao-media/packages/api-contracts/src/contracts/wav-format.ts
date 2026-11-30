function isPcm16Mono32kHz(view: DataView, offset: number): boolean {
  return (
    view.getUint16(offset, true) === 1 &&
    view.getUint16(offset + 2, true) === 1 &&
    view.getUint32(offset + 4, true) === 32000 &&
    view.getUint32(offset + 8, true) === 64000 &&
    view.getUint16(offset + 12, true) === 2 &&
    view.getUint16(offset + 14, true) === 16
  );
}

/** 按 RIFF 块边界读取 PCM16 单声道 32 kHz 音频的精确毫秒数，文件不完整或格式不符时返回 null。 */
export function pcmWavDurationMs(bytes: Uint8Array): number | null {
  const tag = (offset: number) => String.fromCharCode(...bytes.subarray(offset, offset + 4));
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (bytes.length < 46 || tag(0) !== 'RIFF' || tag(8) !== 'WAVE' || view.getUint32(4, true) !== bytes.length - 8)
    return null;

  let hasFormat = false;
  let dataBytes = 0;
  for (let offset = 12; offset < bytes.length;) {
    const start = offset + 8;
    if (start > bytes.length) return null;
    const size = view.getUint32(offset + 4, true);
    const next = start + size + (size % 2);
    if (next > bytes.length) return null;

    const id = tag(offset);
    if (id === 'fmt ') {
      if (hasFormat || size < 16 || !isPcm16Mono32kHz(view, start)) return null;
      hasFormat = true;
    } else if (id === 'data') {
      if (!hasFormat || dataBytes || !size || size % 2) return null;
      dataBytes = size;
    }
    offset = next;
  }
  return dataBytes ? dataBytes / 64 : null;
}
