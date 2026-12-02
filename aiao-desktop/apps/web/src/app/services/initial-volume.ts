import type { EnvironmentInjector } from '@angular/core';
import { buildSeed, writeSeed } from '../disk/disk-seed';
import type { DiskStore } from '../disk/disk-store';
import { photoEncoder } from './photo-encoder';

export function seedInitialVolume(store: DiskStore, injector: EnvironmentInjector): Promise<void> {
  return writeSeed(store, buildSeed(), photoEncoder(injector));
}
