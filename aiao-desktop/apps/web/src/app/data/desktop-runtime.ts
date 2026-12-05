export const TAURI_WORKSPACE_ORIGIN = 'tauri://localhost';

/** 只认安装壳保留的来源；壳的 IPC 不可用时也不能回落到浏览器存储。 */
export function isNativeDesktop(address: string): boolean {
  const { protocol, hostname, port, username, password } = new URL(address);
  if (port || username || password) return false;
  return protocol === 'tauri:' ?
      hostname === 'localhost'
    : (protocol === 'http:' || protocol === 'https:') && hostname === 'tauri.localhost';
}
