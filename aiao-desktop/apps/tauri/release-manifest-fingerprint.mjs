import { createHash } from 'node:crypto';

export const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

/** 依次绑定两份清单的原始字节，与 JSON 格式化方式无关地拒绝替换。 */
export function manifestPairSha256(latest, installers) {
  return sha256(`${sha256(latest)}\n${sha256(installers)}\n`);
}
