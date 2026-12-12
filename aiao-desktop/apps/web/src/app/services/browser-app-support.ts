import type { DesktopCapability } from '@aiao/orbit/desktop';

import { DesktopAppManifest, grantedCapabilities } from './desktop-apps';

/** 握手与授权共用的能力列表。WebKit 拒绝经 MessagePort 发起的宿主剪贴板读取。 */
export function supportedAppCapabilities(
  app: DesktopAppManifest,
  userAgent = navigator.userAgent
): readonly DesktopCapability[] {
  const capabilities = grantedCapabilities(app);
  const webkit = /AppleWebKit\//.test(userAgent) && !/(?:Chrome|Chromium|Edg|OPR)\//.test(userAgent);
  return app.kind === 'web' && webkit ?
      capabilities.filter(capability => capability !== 'clipboard:read')
    : capabilities;
}
