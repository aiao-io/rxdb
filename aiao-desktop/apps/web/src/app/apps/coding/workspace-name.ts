const sensitive = /(?:credential|secret|password|token|^id_|^\.env|\.(?:pem|key|p12|pfx|kdbx|jks)$)/iu;
const device = /^(?:con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/iu;

/** 与网关 workspace-path.mjs 的 allowedFileName 同口径：不满足时返回提示键，满足返回 null。 */
export function workspaceNameIssue(
  name: string,
  content: string
): 'fileNameInvalid' | 'fileContentTooLarge' | null {
  if (
    !/^[a-z\d][a-z\d_.-]{0,119}$/iu.test(name) ||
    name.endsWith('.') ||
    sensitive.test(name) ||
    device.test(name)
  )
    return 'fileNameInvalid';
  if (new TextEncoder().encode(content).length > 8192) return 'fileContentTooLarge';
  return null;
}
