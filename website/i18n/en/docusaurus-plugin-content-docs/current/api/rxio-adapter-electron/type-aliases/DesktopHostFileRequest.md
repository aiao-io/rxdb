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

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:316](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L316)

renderer 可以发给文件 host 的全部请求。
