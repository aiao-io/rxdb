# DesktopHostFileRequest

```ts
type DesktopHostFileRequest =
  | DesktopHostFileOpenRequest
  | DesktopHostFileCloseRequest
  | DesktopHostFilePathRequest
  | DesktopHostFileMoveRequest
  | DesktopHostFileReadRequest
  | DesktopHostFileWriteBeginRequest
  | DesktopHostFileWriteChunkRequest
  | DesktopHostFileWriteFinishRequest
  | DesktopHostFileLockAcquireRequest
  | DesktopHostFileLockReleaseRequest;
```

Defined in: [rx-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:316](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L316)

renderer 可以发给文件 host 的全部请求。
