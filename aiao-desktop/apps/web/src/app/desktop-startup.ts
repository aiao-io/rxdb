import { InjectionToken, type Signal, signal } from '@angular/core';

export const DESKTOP_MOUNTED = new InjectionToken<() => void>('Desktop filesystem mounted');

export const DESKTOP_REVEALED = new InjectionToken<Signal<boolean>>('Desktop revealed', {
  factory: () => signal(true).asReadonly()
});
