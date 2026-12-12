import { isNativeDesktop } from '../data/desktop-runtime';

export const DESKTOP_NAME = 'Aiao Desktop';

export function desktopEdition(address: string): 'apps.about.installedEdition' | 'apps.about.webEdition' {
  return isNativeDesktop(address) ? 'apps.about.installedEdition' : 'apps.about.webEdition';
}

const SYSTEMS = [
  [/iPhone|iPod/, 'iOS'],
  [/iPad/, 'iPadOS'],
  [/Android/, 'Android'],
  [/CrOS/, 'ChromeOS'],
  [/Windows/, 'Windows'],
  [/Macintosh/, 'macOS'],
  [/Linux/, 'Linux']
] as const;

export function operatingSystemOf(agent: string, platform: string, touchPoints: number): string | undefined {
  if (platform === 'MacIntel' && touchPoints > 1) return 'iPadOS';
  return SYSTEMS.find(([pattern]) => pattern.test(agent))?.[1];
}
