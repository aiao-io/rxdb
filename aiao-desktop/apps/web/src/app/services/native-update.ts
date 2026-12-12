import { InjectionToken } from '@angular/core';

export interface NativeUpdateCheck {
  readonly currentVersion: string;
  readonly source: string | null;
  readonly status:
    | { readonly state: 'unconfigured' | 'up-to-date' }
    | { readonly state: 'failed'; readonly reason: string }
    | { readonly state: 'available'; readonly id: number; readonly version: string; readonly installer: string };
}

export interface SavedNativeInstaller {
  readonly path: string;
  readonly sha256: string;
}

export interface NativeUpdateHost {
  check(): Promise<NativeUpdateCheck>;
  save(id: number): Promise<SavedNativeInstaller | null>;
}

export const NATIVE_UPDATE_HOST = new InjectionToken<NativeUpdateHost>('NATIVE_UPDATE_HOST');
