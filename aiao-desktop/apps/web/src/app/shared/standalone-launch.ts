/** 「在应用中打开」与安装后的启动都是 standalone 显示模式；兼容 iOS 的 navigator.standalone 信号。 */
export function isStandaloneLaunch(
  matchMediaImpl: ((query: string) => { matches: boolean }) | undefined = (
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
  ) ?
    window.matchMedia
  : undefined,
  standalone: boolean | undefined = (navigator as Navigator & { standalone?: boolean }).standalone
): boolean {
  if (!matchMediaImpl) return false;
  if (matchMediaImpl('(display-mode: standalone)').matches) return true;
  return standalone === true;
}
