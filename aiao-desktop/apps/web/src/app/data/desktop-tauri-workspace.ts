import type { RxDB } from '@aiao/rxdb';
import { RxDBAdapterTauri, TAURI_ADAPTER_NAME, createTauriHostTransport } from '@aiao/rxdb-adapter-tauri';
import { createDesktopStorageFilesystem } from '@aiao/rxdb-plugin-storage/desktop';
import { invoke } from '@tauri-apps/api/core';
import { listen } from '@tauri-apps/api/event';

import { requireRestoreGeneration } from './desktop-data-location';
import type { DesktopNativeBackend } from './desktop-database';
import type { DesktopLocationGuard } from './desktop-location-guard';
import type { SchemaGuard } from './schema-guard';

type Transaction = Parameters<RxDBAdapterTauri['transaction']>[0];

class GuardedTauriAdapter extends RxDBAdapterTauri {
  constructor(
    db: RxDB,
    transport: ReturnType<typeof createTauriHostTransport>,
    private readonly guard: SchemaGuard,
    private readonly location: DesktopLocationGuard
  ) {
    super(db, { transport, databaseName: `${location.location.databaseName}.sqlite` });
  }

  override transaction<T extends Transaction>(task: T, transactionLog = true): Promise<Awaited<ReturnType<T>>> {
    return this.location.write(async () => {
      await this.guard.assertWritable();
      return super.transaction(task, transactionLog);
    });
  }
}

/** SQLite 和文件体使用同一条定向到主窗口的宿主通道。 */
export function createTauriDesktopBackend(): DesktopNativeBackend {
  const transport = createTauriHostTransport({ invoke, listen, target: 'main' });
  const files = createDesktopStorageFilesystem({ transport });
  return {
    name: TAURI_ADAPTER_NAME,
    kind: 'tauri',
    adapter: async (db, guard, location) => new GuardedTauriAdapter(db, transport, guard, location),
    filesystem: root => files(root, { localAdapterName: TAURI_ADAPTER_NAME }),
    workspacePath: () => invoke<string>('desktop_workspace_path'),
    discard: generation => invoke<void>('desktop_discard_generation', { generation: requireRestoreGeneration(generation) }),
    erase: () => invoke<void>('desktop_erase_workspace')
  };
}
