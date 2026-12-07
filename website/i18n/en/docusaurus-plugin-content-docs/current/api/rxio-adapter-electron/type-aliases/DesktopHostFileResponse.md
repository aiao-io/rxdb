# DesktopHostFileResponse

```ts
type DesktopHostFileResponse =
  | {
      kind: 'file.open';
      result: {
        protocolVersion: number;
        sessionId: string;
      };
    }
  | {
      kind: 'file.close';
    }
  | {
      kind: 'file.stat';
      result: DesktopHostFileStat | null;
    }
  | {
      kind: 'file.list';
      result: readonly DesktopHostFileEntry[];
    }
  | {
      kind: 'file.mkdir';
    }
  | {
      kind: 'file.rmdir';
    }
  | {
      kind: 'file.remove';
    }
  | {
      kind: 'file.move';
    }
  | {
      kind: 'file.read';
      result: DesktopHostFileReadResult;
    }
  | {
      kind: 'file.writeBegin';
      result: {
        writeId: string;
      };
    }
  | {
      kind: 'file.writeChunk';
    }
  | {
      kind: 'file.writeCommit';
    }
  | {
      kind: 'file.writeAbort';
    }
  | {
      kind: 'file.lockAcquire';
      result: {
        lockId: string;
      };
    }
  | {
      kind: 'file.lockRelease';
    }
  | {
      code: RxDBAdapterDesktopErrorCode;
      kind: 'error';
      message: string;
    };
```

Defined in: [rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts:338](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/desktop/desktop-host-protocol.d.ts#L338)

host 对一次文件请求的应答，失败同样走正常返回值。
