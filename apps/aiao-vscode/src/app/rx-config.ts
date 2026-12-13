import { AiaoRx, getEntityMetadata, SyncType } from '@aiao/rx';
import { AiaoRxAdapterSqlite, SqliteOptions } from '@aiao/rx-adapter-sqlite-wasm';
import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import {
  WorkbenchLayoutState,
  WorkbenchLocalState,
  WorkbenchProject,
  WorkbenchRemoteProject,
  WorkbenchSessionState
} from '../workbench/rx-catalog.js';

const ADAPTER_NAME = 'sqlite-wasm' as const;

let rx: AiaoRx | undefined;

function sqliteWasmOptions(): SqliteOptions {
  return {
    vfs: 'opfs',
    wasmUrl: new URL('sqlite-wasm/wa-sqlite.wasm', document.baseURI).href,
    worker: true,
    workerInstance: new Worker(new URL('./sqlite-wasm.worker', import.meta.url), {
      type: 'module',
      name: 'aiao-vscode-sqlite-worker'
    })
  };
}

/** 应用数据库：保存项目元数据、恢复草稿与偏好，已保存源码与 Git 历史留在独占的 OPFS 仓库里。 */
export function setupAiaoRx(): AiaoRx {
  if (rx) return rx;
  if (!isPlatformBrowser(inject(PLATFORM_ID))) throw new Error('AiaoRx setup requires a browser platform');
  rx = new AiaoRx({
    dbName: 'aiao-vscode',
    context: { userId: 'local' },
    entities: [
      WorkbenchProject,
      WorkbenchRemoteProject,
      WorkbenchSessionState,
      WorkbenchLayoutState,
      WorkbenchLocalState
    ],
    sync: { local: { adapter: ADAPTER_NAME }, type: SyncType.None }
  });
  rx.adapter(ADAPTER_NAME, async db => new AiaoRxAdapterSqlite(db, sqliteWasmOptions()));
  rx.init();

  if (import.meta.env.DEV) {
    // 先在同步作用域里定住实例：模块级 `rx` 是 `AiaoRx | undefined`，到了异步回调里收窄会失效。
    const instance = rx;
    void import('@aiao/rx-devtools').then(({ getDevToolsConnector }) => {
      getDevToolsConnector().init(instance, getEntityMetadata);
    });
  }

  void rx.connect(ADAPTER_NAME).catch(error => console.error('AiaoRx connect failed', error));
  return rx;
}
