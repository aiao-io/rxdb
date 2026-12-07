# isOpfsAccessHandleBusy()

```ts
function isOpfsAccessHandleBusy(fileName): Promise<boolean>;
```

Defined in: [rxio-adapter-sqlite-core/src/opfs-open-retry.ts:165](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/opfs-open-retry.ts#L165)

OPFS 根目录下的库文件此刻是否被别的上下文占着同步访问句柄。

## Parameters

| Parameter  | Type     | Description |
| ---------- | -------- | ----------- |
| `fileName` | `string` | 库文件名    |

## Returns

`Promise`&lt;`boolean`&gt;

开得了句柄（随即关闭）或文件不存在时为 `false`；被占用（`NoModificationAllowedError`）时为 `true`

## Remarks

`createSyncAccessHandle()` 只在专用 Worker 里可用；OPFS VFS 本身也只在 Worker 里运行。
